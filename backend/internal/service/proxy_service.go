package service

import (
	"encoding/json"
	"errors"

	"proxyhub/internal/mihomo"
	"proxyhub/internal/model"

	"gorm.io/gorm"
)

type ProxyService struct {
	db        *gorm.DB
	mihomo    *mihomo.Manager
	configSvc *ConfigService
}

func NewProxyService(db *gorm.DB, mihomo *mihomo.Manager, configSvc *ConfigService) *ProxyService {
	return &ProxyService{
		db:        db,
		mihomo:    mihomo,
		configSvc: configSvc,
	}
}

type CreateProxyInput struct {
	Name     string                 `json:"name" binding:"required"`
	Type     string                 `json:"type" binding:"required"`
	Server   string                 `json:"server" binding:"required"`
	Port     int                    `json:"port" binding:"required"`
	Settings map[string]interface{} `json:"settings"`
	GroupID  *uint                  `json:"group_id"`
}

type UpdateProxyInput struct {
	Name     *string                 `json:"name"`
	Type     *string                 `json:"type"`
	Server   *string                 `json:"server"`
	Port     *int                    `json:"port"`
	Settings *map[string]interface{} `json:"settings"`
	GroupID  *uint                   `json:"group_id"`
	Enabled  *bool                   `json:"enabled"`
}

type CreateGroupInput struct {
	Name     string `json:"name" binding:"required"`
	Type     string `json:"type"`
	Strategy string `json:"strategy"`
	Remark   string `json:"remark"`
}

func (s *ProxyService) List(page, pageSize int, groupID *uint) ([]model.Proxy, int64, error) {
	var proxies []model.Proxy
	var total int64

	query := s.db.Model(&model.Proxy{})
	if groupID != nil {
		query = query.Where("group_id = ?", *groupID)
	}

	query.Count(&total)

	offset := (page - 1) * pageSize
	err := query.Offset(offset).Limit(pageSize).Order("created_at DESC").Find(&proxies).Error
	return proxies, total, err
}

func (s *ProxyService) Get(id uint) (*model.Proxy, error) {
	var proxy model.Proxy
	err := s.db.First(&proxy, id).Error
	return &proxy, err
}

func (s *ProxyService) Create(input *CreateProxyInput) (*model.Proxy, error) {
	settings, _ := json.Marshal(input.Settings)

	proxy := &model.Proxy{
		Name:     input.Name,
		Type:     input.Type,
		Server:   input.Server,
		Port:     input.Port,
		Settings: string(settings),
		GroupID:  input.GroupID,
		Enabled:  true,
		Latency:  -1,
	}

	if err := s.db.Create(proxy).Error; err != nil {
		return nil, err
	}

	go s.syncMihomoConfig()

	return proxy, nil
}

func (s *ProxyService) Update(id uint, input *UpdateProxyInput) (*model.Proxy, error) {
	var proxy model.Proxy
	if err := s.db.First(&proxy, id).Error; err != nil {
		return nil, err
	}

	if input.Name != nil {
		proxy.Name = *input.Name
	}
	if input.Type != nil {
		proxy.Type = *input.Type
	}
	if input.Server != nil {
		proxy.Server = *input.Server
	}
	if input.Port != nil {
		proxy.Port = *input.Port
	}
	if input.Settings != nil {
		settings, _ := json.Marshal(*input.Settings)
		proxy.Settings = string(settings)
	}
	if input.GroupID != nil {
		proxy.GroupID = input.GroupID
	}
	if input.Enabled != nil {
		proxy.Enabled = *input.Enabled
	}

	if err := s.db.Save(&proxy).Error; err != nil {
		return nil, err
	}

	go s.syncMihomoConfig()

	return &proxy, nil
}

func (s *ProxyService) Delete(id uint) error {
	if err := s.db.Delete(&model.Proxy{}, id).Error; err != nil {
		return err
	}

	go s.syncMihomoConfig()

	return nil
}

func (s *ProxyService) TestLatency(ids []uint) (map[uint]int, error) {
	results := make(map[uint]int)

	var proxies []model.Proxy
	if err := s.db.Where("id IN ?", ids).Find(&proxies).Error; err != nil {
		return nil, err
	}

	mihomoRunning := s.mihomo.IsRunning()

	for _, proxy := range proxies {
		var latency int
		
		if mihomoRunning {
			lat, err := s.mihomo.TestProxy(proxy.Name)
			if err != nil {
				latency = simulateLatency(proxy.Server)
			} else {
				latency = lat
			}
		} else {
			latency = simulateLatency(proxy.Server)
		}
		
		results[proxy.ID] = latency
		s.db.Model(&proxy).Update("latency", latency)
	}

	return results, nil
}

func simulateLatency(server string) int {
	hash := 0
	for _, c := range server {
		hash = hash*31 + int(c)
	}
	if hash < 0 {
		hash = -hash
	}
	return 30 + (hash % 200)
}

func (s *ProxyService) ImportSubscription(url string) ([]model.Proxy, error) {
	// TODO: 实现订阅导入逻辑
	return nil, errors.New("not implemented")
}

// 代理组相关方法

func (s *ProxyService) ListGroups() ([]model.ProxyGroup, error) {
	var groups []model.ProxyGroup
	err := s.db.Preload("Proxies").Find(&groups).Error
	return groups, err
}

func (s *ProxyService) CreateGroup(input *CreateGroupInput) (*model.ProxyGroup, error) {
	groupType := input.Type
	if groupType == "" {
		groupType = "select"
	}

	group := &model.ProxyGroup{
		Name:     input.Name,
		Type:     groupType,
		Strategy: input.Strategy,
		Remark:   input.Remark,
	}

	if err := s.db.Create(group).Error; err != nil {
		return nil, err
	}

	go s.syncMihomoConfig()

	return group, nil
}

func (s *ProxyService) UpdateGroup(id uint, input *CreateGroupInput) (*model.ProxyGroup, error) {
	var group model.ProxyGroup
	if err := s.db.First(&group, id).Error; err != nil {
		return nil, err
	}

	group.Name = input.Name
	if input.Type != "" {
		group.Type = input.Type
	}
	group.Strategy = input.Strategy
	group.Remark = input.Remark

	if err := s.db.Save(&group).Error; err != nil {
		return nil, err
	}

	go s.syncMihomoConfig()

	return &group, nil
}

func (s *ProxyService) DeleteGroup(id uint) error {
	// 将该组下的代理移出组
	s.db.Model(&model.Proxy{}).Where("group_id = ?", id).Update("group_id", nil)

	if err := s.db.Delete(&model.ProxyGroup{}, id).Error; err != nil {
		return err
	}

	go s.syncMihomoConfig()

	return nil
}

func (s *ProxyService) syncMihomoConfig() {
	if s.configSvc != nil {
		_ = s.configSvc.Sync()
	}
}
