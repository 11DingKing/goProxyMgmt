package service

import (
	"proxyhub/internal/mihomo"
	"proxyhub/internal/model"

	"gorm.io/gorm"
)

type RuleService struct {
	db        *gorm.DB
	mihomo    *mihomo.Manager
	configSvc *ConfigService
}

func NewRuleService(db *gorm.DB, mihomo *mihomo.Manager, configSvc *ConfigService) *RuleService {
	return &RuleService{
		db:        db,
		mihomo:    mihomo,
		configSvc: configSvc,
	}
}

type CreateRuleInput struct {
	Type     string `json:"type" binding:"required"`
	Payload  string `json:"payload" binding:"required"`
	Target   string `json:"target" binding:"required"`
	Priority int    `json:"priority"`
	Remark   string `json:"remark"`
}

type UpdateRuleInput struct {
	Type     *string `json:"type"`
	Payload  *string `json:"payload"`
	Target   *string `json:"target"`
	Priority *int    `json:"priority"`
	Enabled  *bool   `json:"enabled"`
	Remark   *string `json:"remark"`
}

type UserProxyInput struct {
	UserID  uint  `json:"user_id" binding:"required"`
	ProxyID *uint `json:"proxy_id"`
	GroupID *uint `json:"group_id"`
}

func (s *RuleService) List() ([]model.Rule, error) {
	var rules []model.Rule
	err := s.db.Order("priority ASC").Find(&rules).Error
	return rules, err
}

func (s *RuleService) Create(input *CreateRuleInput) (*model.Rule, error) {
	rule := &model.Rule{
		Type:     input.Type,
		Payload:  input.Payload,
		Target:   input.Target,
		Priority: input.Priority,
		Remark:   input.Remark,
		Enabled:  true,
	}

	if err := s.db.Create(rule).Error; err != nil {
		return nil, err
	}

	go s.syncMihomoConfig()

	return rule, nil
}

func (s *RuleService) Update(id uint, input *UpdateRuleInput) (*model.Rule, error) {
	var rule model.Rule
	if err := s.db.First(&rule, id).Error; err != nil {
		return nil, err
	}

	if input.Type != nil {
		rule.Type = *input.Type
	}
	if input.Payload != nil {
		rule.Payload = *input.Payload
	}
	if input.Target != nil {
		rule.Target = *input.Target
	}
	if input.Priority != nil {
		rule.Priority = *input.Priority
	}
	if input.Enabled != nil {
		rule.Enabled = *input.Enabled
	}
	if input.Remark != nil {
		rule.Remark = *input.Remark
	}

	if err := s.db.Save(&rule).Error; err != nil {
		return nil, err
	}

	go s.syncMihomoConfig()

	return &rule, nil
}

func (s *RuleService) Delete(id uint) error {
	if err := s.db.Delete(&model.Rule{}, id).Error; err != nil {
		return err
	}

	go s.syncMihomoConfig()

	return nil
}

func (s *RuleService) Reorder(ids []uint) error {
	for i, id := range ids {
		if err := s.db.Model(&model.Rule{}).Where("id = ?", id).Update("priority", i).Error; err != nil {
			return err
		}
	}

	go s.syncMihomoConfig()

	return nil
}

func (s *RuleService) TestMatch(domain string, ip string) (string, error) {
	// TODO: 实现规则匹配测试
	return "PROXY", nil
}

// 用户-代理映射

func (s *RuleService) ListUserProxies() ([]model.UserProxy, error) {
	var mappings []model.UserProxy
	err := s.db.Preload("User").Preload("Proxy").Preload("Group").Find(&mappings).Error
	return mappings, err
}

func (s *RuleService) SetUserProxy(input *UserProxyInput) (*model.UserProxy, error) {
	var mapping model.UserProxy

	// 查找是否已存在映射
	err := s.db.Where("user_id = ?", input.UserID).First(&mapping).Error
	if err == gorm.ErrRecordNotFound {
		// 创建新映射
		mapping = model.UserProxy{
			UserID:  input.UserID,
			ProxyID: input.ProxyID,
			GroupID: input.GroupID,
		}
		if err := s.db.Create(&mapping).Error; err != nil {
			return nil, err
		}
	} else if err == nil {
		// 更新现有映射
		mapping.ProxyID = input.ProxyID
		mapping.GroupID = input.GroupID
		if err := s.db.Save(&mapping).Error; err != nil {
			return nil, err
		}
	} else {
		return nil, err
	}

	go s.syncMihomoConfig()

	// 重新加载关联
	s.db.Preload("User").Preload("Proxy").Preload("Group").First(&mapping, mapping.ID)

	return &mapping, nil
}

func (s *RuleService) syncMihomoConfig() {
	if s.configSvc != nil {
		_ = s.configSvc.Sync()
	}
}
