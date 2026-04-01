package model

import (
	"os"
	"path/filepath"
	"time"

	"github.com/glebarez/sqlite"
	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

func InitDB(dbPath string) (*gorm.DB, error) {
	// 确保数据目录存在
	dir := filepath.Dir(dbPath)
	if err := os.MkdirAll(dir, 0755); err != nil {
		return nil, err
	}

	db, err := gorm.Open(sqlite.Open(dbPath), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
	})
	if err != nil {
		return nil, err
	}

	// 自动迁移
	if err := db.AutoMigrate(
		&User{},
		&Proxy{},
		&ProxyGroup{},
		&Rule{},
		&UserProxy{},
		&SystemConfig{},
	); err != nil {
		return nil, err
	}

	// 初始化默认配置和种子数据
	initDefaultConfig(db)
	initSeedData(db)

	return db, nil
}

func initDefaultConfig(db *gorm.DB) {
	var count int64
	db.Model(&SystemConfig{}).Count(&count)
	if count == 0 {
		db.Create(&SystemConfig{
			Key:   "initialized",
			Value: time.Now().Format(time.RFC3339),
		})
	}
}

func initSeedData(db *gorm.DB) {
	// 检查是否已有数据
	var userCount int64
	db.Model(&User{}).Count(&userCount)
	if userCount > 0 {
		return
	}

	// 生成密码哈希
	passwordHash, _ := bcrypt.GenerateFromPassword([]byte("123456"), bcrypt.DefaultCost)

	// 创建初始用户
	users := []User{
		{Username: "zhangsan", PasswordHash: string(passwordHash), Port: 10001, Protocol: "vmess", UUID: uuid.New().String(), Enabled: true, Remark: "张三 - 技术部"},
		{Username: "lisi", PasswordHash: string(passwordHash), Port: 10002, Protocol: "vless", UUID: uuid.New().String(), Enabled: true, Remark: "李四 - 产品部"},
		{Username: "wangwu", PasswordHash: string(passwordHash), Port: 10003, Protocol: "trojan", UUID: uuid.New().String(), Enabled: true, Remark: "王五 - 运营部"},
	}
	db.Create(&users)

	// 创建代理分组
	groups := []ProxyGroup{
		{Name: "香港节点", Type: "select", Remark: "香港地区高速节点"},
		{Name: "美国节点", Type: "url-test", Remark: "美国地区节点组"},
		{Name: "自动选择", Type: "url-test", Remark: "自动选择延迟最低节点"},
	}
	db.Create(&groups)

	// 获取分组ID
	var hkGroup, usGroup ProxyGroup
	db.Where("name = ?", "香港节点").First(&hkGroup)
	db.Where("name = ?", "美国节点").First(&usGroup)

	// 创建代理节点
	proxies := []Proxy{
		{Name: "HK-BGP-01", Type: "vmess", Server: "hk01.proxyhub.net", Port: 443, GroupID: &hkGroup.ID, Latency: 42, Enabled: true},
		{Name: "HK-IEPL-02", Type: "ss", Server: "hk02.proxyhub.net", Port: 8388, GroupID: &hkGroup.ID, Latency: 56, Enabled: true},
		{Name: "US-LAX-01", Type: "trojan", Server: "lax01.proxyhub.net", Port: 443, GroupID: &usGroup.ID, Latency: 168, Enabled: true},
		{Name: "US-SJC-02", Type: "vless", Server: "sjc02.proxyhub.net", Port: 443, GroupID: &usGroup.ID, Latency: 185, Enabled: true},
	}
	db.Create(&proxies)

	// 创建路由规则
	rules := []Rule{
		{Type: "DOMAIN-SUFFIX", Payload: "google.com", Target: "PROXY", Priority: 100, Enabled: true, Remark: "Google 服务"},
		{Type: "DOMAIN-SUFFIX", Payload: "github.com", Target: "PROXY", Priority: 90, Enabled: true, Remark: "GitHub 访问"},
		{Type: "DOMAIN-KEYWORD", Payload: "youtube", Target: "PROXY", Priority: 80, Enabled: true, Remark: "YouTube 视频"},
		{Type: "GEOIP", Payload: "CN", Target: "DIRECT", Priority: 50, Enabled: true, Remark: "国内 IP 直连"},
		{Type: "DOMAIN-SUFFIX", Payload: "baidu.com", Target: "DIRECT", Priority: 70, Enabled: true, Remark: "国内网站直连"},
	}
	db.Create(&rules)

	// 获取创建的用户
	var user1, user2, user3 User
	db.Where("username = ?", "zhangsan").First(&user1)
	db.Where("username = ?", "lisi").First(&user2)
	db.Where("username = ?", "wangwu").First(&user3)

	// 获取自动选择分组
	var autoGroup ProxyGroup
	db.Where("name = ?", "自动选择").First(&autoGroup)

	// 创建用户出口映射
	userProxies := []UserProxy{
		{UserID: user1.ID, GroupID: &hkGroup.ID, Priority: 10},
		{UserID: user2.ID, GroupID: &usGroup.ID, Priority: 10},
		{UserID: user3.ID, GroupID: &autoGroup.ID, Priority: 10},
	}
	db.Create(&userProxies)
}
