package service

import (
	"encoding/json"
	"os"
	"runtime"
	"time"

	"proxyhub/internal/config"
	"proxyhub/internal/mihomo"
	"proxyhub/internal/model"

	"gorm.io/gorm"
)

type SystemService struct {
	db        *gorm.DB
	mihomo    *mihomo.Manager
	config    *config.Config
	startTime time.Time
}

func NewSystemService(db *gorm.DB, mihomo *mihomo.Manager, cfg *config.Config) *SystemService {
	return &SystemService{
		db:        db,
		mihomo:    mihomo,
		config:    cfg,
		startTime: time.Now(),
	}
}

type SystemStatus struct {
	Status        string `json:"status"`
	Uptime        int64  `json:"uptime"`
	MihomoRunning bool   `json:"mihomo_running"`
	Version       string `json:"version"`
	GoVersion     string `json:"go_version"`
	OS            string `json:"os"`
	Arch          string `json:"arch"`
}

type SystemStats struct {
	UserCount        int64                  `json:"user_count"`
	ActiveUserCount  int64                  `json:"active_user_count"`
	ProxyCount       int64                  `json:"proxy_count"`
	RuleCount        int64                  `json:"rule_count"`
	ConnectionCount  int                    `json:"connection_count"`
	UploadTotal      int64                  `json:"upload_total"`
	DownloadTotal    int64                  `json:"download_total"`
	MemoryUsage      uint64                 `json:"memory_usage"`
	Connections      map[string]interface{} `json:"connections"`
}

func (s *SystemService) Status() (*SystemStatus, error) {
	return &SystemStatus{
		Status:        "running",
		Uptime:        int64(time.Since(s.startTime).Seconds()),
		MihomoRunning: s.mihomo.IsRunning(),
		Version:       "1.0.0",
		GoVersion:     runtime.Version(),
		OS:            runtime.GOOS,
		Arch:          runtime.GOARCH,
	}, nil
}

func (s *SystemService) Stats() (*SystemStats, error) {
	var userCount, activeUserCount, proxyCount, ruleCount int64

	s.db.Model(&model.User{}).Count(&userCount)
	s.db.Model(&model.User{}).Where("enabled = ?", true).Count(&activeUserCount)
	s.db.Model(&model.Proxy{}).Count(&proxyCount)
	s.db.Model(&model.Rule{}).Count(&ruleCount)

	// 获取内存使用
	var m runtime.MemStats
	runtime.ReadMemStats(&m)

	// 获取连接信息
	var connections map[string]interface{}
	var connectionCount int
	var uploadTotal, downloadTotal int64

	if connData, err := s.mihomo.GetConnections(); err == nil {
		connections = connData
		if conns, ok := connData["connections"].([]interface{}); ok {
			connectionCount = len(conns)
		}
		if upload, ok := connData["uploadTotal"].(float64); ok {
			uploadTotal = int64(upload)
		}
		if download, ok := connData["downloadTotal"].(float64); ok {
			downloadTotal = int64(download)
		}
	}

	return &SystemStats{
		UserCount:       userCount,
		ActiveUserCount: activeUserCount,
		ProxyCount:      proxyCount,
		RuleCount:       ruleCount,
		ConnectionCount: connectionCount,
		UploadTotal:     uploadTotal,
		DownloadTotal:   downloadTotal,
		MemoryUsage:     m.Alloc,
		Connections:     connections,
	}, nil
}

func (s *SystemService) Reload() error {
	return s.mihomo.Reload()
}

func (s *SystemService) Restart() error {
	return s.mihomo.Restart()
}

func (s *SystemService) Backup() ([]byte, error) {
	var users []model.User
	var proxies []model.Proxy
	var groups []model.ProxyGroup
	var rules []model.Rule
	var userProxies []model.UserProxy
	var configs []model.SystemConfig

	s.db.Find(&users)
	s.db.Find(&proxies)
	s.db.Find(&groups)
	s.db.Find(&rules)
	s.db.Find(&userProxies)
	s.db.Find(&configs)

	backup := map[string]interface{}{
		"users":        users,
		"proxies":      proxies,
		"proxy_groups": groups,
		"rules":        rules,
		"user_proxies": userProxies,
		"configs":      configs,
		"backup_time":  time.Now().Format(time.RFC3339),
		"version":      "1.0.0",
	}

	return json.MarshalIndent(backup, "", "  ")
}

func (s *SystemService) Restore(data []byte) error {
	var backup map[string]interface{}
	if err := json.Unmarshal(data, &backup); err != nil {
		return err
	}

	// TODO: 实现完整的恢复逻辑
	return nil
}

func (s *SystemService) GetLogs(lines int) ([]string, error) {
	// TODO: 实现日志读取
	return []string{}, nil
}

func (s *SystemService) GetConfig(key string) (string, error) {
	var cfg model.SystemConfig
	err := s.db.Where("key = ?", key).First(&cfg).Error
	if err != nil {
		return "", err
	}
	return cfg.Value, nil
}

func (s *SystemService) SetConfig(key, value string) error {
	var cfg model.SystemConfig
	err := s.db.Where("key = ?", key).First(&cfg).Error
	if err == gorm.ErrRecordNotFound {
		cfg = model.SystemConfig{Key: key, Value: value}
		return s.db.Create(&cfg).Error
	} else if err == nil {
		cfg.Value = value
		return s.db.Save(&cfg).Error
	}
	return err
}

func (s *SystemService) Health() bool {
	// 检查数据库连接
	sqlDB, err := s.db.DB()
	if err != nil {
		return false
	}
	if err := sqlDB.Ping(); err != nil {
		return false
	}

	// 检查 Mihomo 配置文件
	if _, err := os.Stat(s.config.Mihomo.ConfigPath); os.IsNotExist(err) {
		return false
	}

	return true
}
