package service

import (
	"errors"
	"fmt"

	"proxyhub/internal/mihomo"
	"proxyhub/internal/model"

	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

type UserService struct {
	db        *gorm.DB
	mihomo    *mihomo.Manager
	configSvc *ConfigService
	basePort  int
}

func NewUserService(db *gorm.DB, mihomo *mihomo.Manager, configSvc *ConfigService) *UserService {
	return &UserService{
		db:        db,
		mihomo:    mihomo,
		configSvc: configSvc,
		basePort:  10000,
	}
}

type CreateUserInput struct {
	Username     string `json:"username" binding:"required"`
	Password     string `json:"password" binding:"required"`
	Protocol     string `json:"protocol"`
	TrafficLimit int64  `json:"traffic_limit"`
	Remark       string `json:"remark"`
}

type UpdateUserInput struct {
	Password     *string `json:"password"`
	Protocol     *string `json:"protocol"`
	TrafficLimit *int64  `json:"traffic_limit"`
	Remark       *string `json:"remark"`
	Enabled      *bool   `json:"enabled"`
}

func (s *UserService) List(page, pageSize int, search string) ([]model.User, int64, error) {
	var users []model.User
	var total int64

	query := s.db.Model(&model.User{})
	if search != "" {
		query = query.Where("username LIKE ?", "%"+search+"%")
	}

	query.Count(&total)

	offset := (page - 1) * pageSize
	err := query.Offset(offset).Limit(pageSize).Order("created_at DESC").Find(&users).Error
	return users, total, err
}

func (s *UserService) Get(id uint) (*model.User, error) {
	var user model.User
	err := s.db.First(&user, id).Error
	if err != nil {
		return nil, err
	}
	return &user, nil
}

func (s *UserService) Create(input *CreateUserInput) (*model.User, error) {
	// 检查用户名是否已存在
	var existing model.User
	if err := s.db.Where("username = ?", input.Username).First(&existing).Error; err == nil {
		return nil, errors.New("username already exists")
	}

	// 生成密码哈希
	hash, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, fmt.Errorf("failed to hash password: %w", err)
	}

	// 分配端口
	port, err := s.allocatePort()
	if err != nil {
		return nil, fmt.Errorf("failed to allocate port: %w", err)
	}

	// 设置默认协议
	protocol := input.Protocol
	if protocol == "" {
		protocol = "vmess"
	}

	user := &model.User{
		Username:     input.Username,
		PasswordHash: string(hash),
		Port:         port,
		Protocol:     protocol,
		UUID:         uuid.New().String(),
		TrafficLimit: input.TrafficLimit,
		Remark:       input.Remark,
		Enabled:      true,
	}

	if err := s.db.Create(user).Error; err != nil {
		return nil, err
	}

	// 触发 Mihomo 配置更新
	go s.syncMihomoConfig()

	return user, nil
}

func (s *UserService) Update(id uint, input *UpdateUserInput) (*model.User, error) {
	var user model.User
	if err := s.db.First(&user, id).Error; err != nil {
		return nil, err
	}

	if input.Password != nil && *input.Password != "" {
		hash, err := bcrypt.GenerateFromPassword([]byte(*input.Password), bcrypt.DefaultCost)
		if err != nil {
			return nil, err
		}
		user.PasswordHash = string(hash)
	}

	if input.Protocol != nil {
		user.Protocol = *input.Protocol
	}
	if input.TrafficLimit != nil {
		user.TrafficLimit = *input.TrafficLimit
	}
	if input.Remark != nil {
		user.Remark = *input.Remark
	}
	if input.Enabled != nil {
		user.Enabled = *input.Enabled
	}

	if err := s.db.Save(&user).Error; err != nil {
		return nil, err
	}

	go s.syncMihomoConfig()

	return &user, nil
}

func (s *UserService) Delete(id uint) error {
	if err := s.db.Delete(&model.User{}, id).Error; err != nil {
		return err
	}

	go s.syncMihomoConfig()

	return nil
}

func (s *UserService) Toggle(id uint) (*model.User, error) {
	var user model.User
	if err := s.db.First(&user, id).Error; err != nil {
		return nil, err
	}

	user.Enabled = !user.Enabled
	if err := s.db.Save(&user).Error; err != nil {
		return nil, err
	}

	go s.syncMihomoConfig()

	return &user, nil
}

func (s *UserService) allocatePort() (int, error) {
	var maxPort int
	s.db.Model(&model.User{}).Select("COALESCE(MAX(port), ?)", s.basePort-1).Scan(&maxPort)
	return maxPort + 1, nil
}

func (s *UserService) syncMihomoConfig() {
	if s.configSvc != nil {
		_ = s.configSvc.Sync()
	}
}
