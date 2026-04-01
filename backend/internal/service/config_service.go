package service

import (
	"encoding/json"
	"log"
	"sync"

	"proxyhub/internal/mihomo"
	"proxyhub/internal/model"

	"gorm.io/gorm"
)

// ConfigService 配置同步服务
type ConfigService struct {
	db     *gorm.DB
	mihomo *mihomo.Manager
	mu     sync.Mutex
}

// NewConfigService 创建配置同步服务
func NewConfigService(db *gorm.DB, mihomoMgr *mihomo.Manager) *ConfigService {
	return &ConfigService{
		db:     db,
		mihomo: mihomoMgr,
	}
}

// Sync 同步配置到 Mihomo
func (s *ConfigService) Sync() error {
	s.mu.Lock()
	defer s.mu.Unlock()

	data, err := s.collectConfigData()
	if err != nil {
		log.Printf("Failed to collect config data: %v", err)
		return err
	}

	if err := s.mihomo.SyncConfig(data); err != nil {
		log.Printf("Failed to sync mihomo config: %v", err)
		return err
	}

	log.Println("Mihomo config synced successfully")
	return nil
}

// SyncAsync 异步同步配置
func (s *ConfigService) SyncAsync() {
	go func() {
		_ = s.Sync()
	}()
}

func (s *ConfigService) collectConfigData() (*mihomo.ConfigData, error) {
	data := &mihomo.ConfigData{}

	// 获取所有启用的代理
	var proxies []model.Proxy
	if err := s.db.Where("enabled = ?", true).Find(&proxies).Error; err != nil {
		return nil, err
	}

	for _, p := range proxies {
		var settings map[string]interface{}
		if p.Settings != "" {
			_ = json.Unmarshal([]byte(p.Settings), &settings)
		}

		data.Proxies = append(data.Proxies, mihomo.ProxyData{
			Name:     p.Name,
			Type:     p.Type,
			Server:   p.Server,
			Port:     p.Port,
			Settings: settings,
			Enabled:  p.Enabled,
		})
	}

	// 获取所有代理组及其关联的代理
	var groups []model.ProxyGroup
	if err := s.db.Preload("Proxies", "enabled = ?", true).Find(&groups).Error; err != nil {
		return nil, err
	}

	for _, g := range groups {
		proxyNames := make([]string, 0)
		for _, p := range g.Proxies {
			proxyNames = append(proxyNames, p.Name)
		}

		data.Groups = append(data.Groups, mihomo.GroupData{
			Name:    g.Name,
			Type:    g.Type,
			Proxies: proxyNames,
		})
	}

	// 获取所有启用的规则
	var rules []model.Rule
	if err := s.db.Where("enabled = ?", true).Order("priority ASC").Find(&rules).Error; err != nil {
		return nil, err
	}

	for _, r := range rules {
		data.Rules = append(data.Rules, mihomo.RuleData{
			Type:    r.Type,
			Payload: r.Payload,
			Target:  r.Target,
			Enabled: r.Enabled,
		})
	}

	return data, nil
}
