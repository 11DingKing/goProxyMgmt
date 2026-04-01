package model

import (
	"time"

	"gorm.io/gorm"
)

// User 用户账号
type User struct {
	ID           uint           `gorm:"primarykey" json:"id"`
	CreatedAt    time.Time      `json:"created_at"`
	UpdatedAt    time.Time      `json:"updated_at"`
	DeletedAt    gorm.DeletedAt `gorm:"index" json:"-"`
	Username     string         `gorm:"uniqueIndex;size:64" json:"username"`
	PasswordHash string         `gorm:"size:256" json:"-"`
	Port         int            `gorm:"uniqueIndex" json:"port"`
	Protocol     string         `gorm:"size:32;default:vmess" json:"protocol"`
	UUID         string         `gorm:"size:64" json:"uuid"`
	Enabled      bool           `gorm:"default:true" json:"enabled"`
	TrafficLimit int64          `gorm:"default:0" json:"traffic_limit"`
	TrafficUsed  int64          `gorm:"default:0" json:"traffic_used"`
	ExpireAt     *time.Time     `json:"expire_at"`
	Remark       string         `gorm:"size:256" json:"remark"`
}

// Proxy 代理节点
type Proxy struct {
	ID        uint           `gorm:"primarykey" json:"id"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
	Name      string         `gorm:"size:128" json:"name"`
	Type      string         `gorm:"size:32" json:"type"`
	Server    string         `gorm:"size:256" json:"server"`
	Port      int            `json:"port"`
	Settings  string         `gorm:"type:text" json:"settings"`
	GroupID   *uint          `json:"group_id"`
	Latency   int            `gorm:"default:-1" json:"latency"`
	Enabled   bool           `gorm:"default:true" json:"enabled"`
}

// ProxyGroup 代理组
type ProxyGroup struct {
	ID        uint           `gorm:"primarykey" json:"id"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
	Name      string         `gorm:"size:128;uniqueIndex" json:"name"`
	Type      string         `gorm:"size:32;default:select" json:"type"`
	Strategy  string         `gorm:"size:32" json:"strategy"`
	Proxies   []Proxy        `gorm:"foreignKey:GroupID" json:"proxies"`
	Remark    string         `gorm:"size:256" json:"remark"`
}

// Rule 路由规则
type Rule struct {
	ID        uint           `gorm:"primarykey" json:"id"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
	Type      string         `gorm:"size:32" json:"type"`
	Payload   string         `gorm:"size:512" json:"payload"`
	Target    string         `gorm:"size:128" json:"target"`
	Priority  int            `gorm:"default:0" json:"priority"`
	Enabled   bool           `gorm:"default:true" json:"enabled"`
	Remark    string         `gorm:"size:256" json:"remark"`
}

// UserProxy 用户-代理映射
type UserProxy struct {
	ID        uint      `gorm:"primarykey" json:"id"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
	UserID    uint      `gorm:"index" json:"user_id"`
	User      User      `json:"user"`
	ProxyID   *uint     `json:"proxy_id"`
	Proxy     *Proxy    `json:"proxy"`
	GroupID   *uint     `json:"group_id"`
	Group     *ProxyGroup `json:"group"`
	Priority  int       `gorm:"default:0" json:"priority"`
}

// SystemConfig 系统配置
type SystemConfig struct {
	ID        uint      `gorm:"primarykey" json:"id"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
	Key       string    `gorm:"uniqueIndex;size:64" json:"key"`
	Value     string    `gorm:"type:text" json:"value"`
}
