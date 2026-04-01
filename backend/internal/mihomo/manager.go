package mihomo

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"os/exec"
	"sync"
	"time"

	"proxyhub/internal/config"

	"gopkg.in/yaml.v3"
)

type Manager struct {
	config  config.MihomoConfig
	cmd     *exec.Cmd
	running bool
	mu      sync.RWMutex
	client  *http.Client
}

func NewManager(cfg config.MihomoConfig) *Manager {
	return &Manager{
		config: cfg,
		client: &http.Client{Timeout: 5 * time.Second},
	}
}

func (m *Manager) Start() error {
	m.mu.Lock()
	defer m.mu.Unlock()

	if m.running {
		return nil
	}

	// 确保配置文件存在
	if err := m.ensureConfig(); err != nil {
		return fmt.Errorf("failed to ensure config: %w", err)
	}

	// 启动 Mihomo 进程
	m.cmd = exec.Command(m.config.BinaryPath, "-d", ".", "-f", m.config.ConfigPath)
	m.cmd.Dir = "."
	m.cmd.Stdout = os.Stdout
	m.cmd.Stderr = os.Stderr

	if err := m.cmd.Start(); err != nil {
		return fmt.Errorf("failed to start mihomo: %w", err)
	}

	m.running = true

	// 等待启动
	time.Sleep(2 * time.Second)

	return nil
}

func (m *Manager) Stop() error {
	m.mu.Lock()
	defer m.mu.Unlock()

	if !m.running || m.cmd == nil {
		return nil
	}

	if err := m.cmd.Process.Kill(); err != nil {
		return fmt.Errorf("failed to kill mihomo: %w", err)
	}

	m.running = false
	return nil
}

func (m *Manager) Restart() error {
	if err := m.Stop(); err != nil {
		return err
	}
	time.Sleep(time.Second)
	return m.Start()
}

func (m *Manager) IsRunning() bool {
	m.mu.RLock()
	defer m.mu.RUnlock()
	return m.running
}

func (m *Manager) ensureConfig() error {
	if _, err := os.Stat(m.config.ConfigPath); os.IsNotExist(err) {
		return m.WriteConfig(DefaultConfig())
	}
	return nil
}

func (m *Manager) WriteConfig(cfg *MihomoConfig) error {
	data, err := yaml.Marshal(cfg)
	if err != nil {
		return fmt.Errorf("failed to marshal config: %w", err)
	}
	return os.WriteFile(m.config.ConfigPath, data, 0644)
}

func (m *Manager) Reload() error {
	url := fmt.Sprintf("http://%s/configs?force=true", m.config.ExternalController)
	
	body := map[string]string{"path": m.config.ConfigPath}
	data, _ := json.Marshal(body)
	
	req, err := http.NewRequest(http.MethodPut, url, bytes.NewReader(data))
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/json")
	if m.config.Secret != "" {
		req.Header.Set("Authorization", "Bearer "+m.config.Secret)
	}

	resp, err := m.client.Do(req)
	if err != nil {
		return fmt.Errorf("failed to reload config: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusNoContent && resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(resp.Body)
		return fmt.Errorf("reload failed: %s", string(body))
	}

	return nil
}

// ConfigData 配置同步所需的数据
type ConfigData struct {
	Proxies []ProxyData
	Groups  []GroupData
	Rules   []RuleData
}

type ProxyData struct {
	Name     string
	Type     string
	Server   string
	Port     int
	Settings map[string]interface{}
	Enabled  bool
}

type GroupData struct {
	Name     string
	Type     string
	Proxies  []string
}

type RuleData struct {
	Type    string
	Payload string
	Target  string
	Enabled bool
}

// SyncConfig 同步配置：生成配置、写入文件、重新加载
func (m *Manager) SyncConfig(data *ConfigData) error {
	cfg := m.generateConfig(data)
	
	if err := m.WriteConfig(cfg); err != nil {
		return fmt.Errorf("failed to write config: %w", err)
	}
	
	if m.running {
		if err := m.Reload(); err != nil {
			return fmt.Errorf("failed to reload config: %w", err)
		}
	}
	
	return nil
}

func (m *Manager) generateConfig(data *ConfigData) *MihomoConfig {
	cfg := DefaultConfig()
	
	// 生成代理配置
	proxies := make([]map[string]interface{}, 0)
	proxyNames := []string{"DIRECT", "REJECT"}
	
	for _, p := range data.Proxies {
		if !p.Enabled {
			continue
		}
		
		proxy := map[string]interface{}{
			"name":   p.Name,
			"type":   p.Type,
			"server": p.Server,
			"port":   p.Port,
		}
		
		// 合并额外设置
		for k, v := range p.Settings {
			proxy[k] = v
		}
		
		proxies = append(proxies, proxy)
		proxyNames = append(proxyNames, p.Name)
	}
	cfg.Proxies = proxies
	
	// 生成代理组配置
	groups := make([]ProxyGroupConfig, 0)
	
	// 添加自定义组
	for _, g := range data.Groups {
		groupProxies := g.Proxies
		if len(groupProxies) == 0 {
			groupProxies = []string{"DIRECT"}
		}
		
		groups = append(groups, ProxyGroupConfig{
			Name:    g.Name,
			Type:    g.Type,
			Proxies: groupProxies,
		})
	}
	
	// 添加默认 PROXY 组（包含所有启用的代理）
	groups = append(groups, ProxyGroupConfig{
		Name:    "PROXY",
		Type:    "select",
		Proxies: proxyNames,
	})
	
	cfg.ProxyGroups = groups
	
	// 生成规则配置
	rules := make([]string, 0)
	for _, r := range data.Rules {
		if !r.Enabled {
			continue
		}
		rule := fmt.Sprintf("%s,%s,%s", r.Type, r.Payload, r.Target)
		rules = append(rules, rule)
	}
	
	// 添加默认规则
	rules = append(rules, "GEOIP,CN,DIRECT")
	rules = append(rules, "MATCH,PROXY")
	cfg.Rules = rules
	
	return cfg
}

func (m *Manager) apiRequest(method, path string, body interface{}) ([]byte, error) {
	url := fmt.Sprintf("http://%s%s", m.config.ExternalController, path)

	var reqBody io.Reader
	if body != nil {
		data, _ := json.Marshal(body)
		reqBody = bytes.NewReader(data)
	}

	req, err := http.NewRequest(method, url, reqBody)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Content-Type", "application/json")
	if m.config.Secret != "" {
		req.Header.Set("Authorization", "Bearer "+m.config.Secret)
	}

	resp, err := m.client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	return io.ReadAll(resp.Body)
}

func (m *Manager) GetProxies() (map[string]interface{}, error) {
	data, err := m.apiRequest(http.MethodGet, "/proxies", nil)
	if err != nil {
		return nil, err
	}

	var result map[string]interface{}
	if err := json.Unmarshal(data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (m *Manager) GetConnections() (map[string]interface{}, error) {
	data, err := m.apiRequest(http.MethodGet, "/connections", nil)
	if err != nil {
		return nil, err
	}

	var result map[string]interface{}
	if err := json.Unmarshal(data, &result); err != nil {
		return nil, err
	}
	return result, nil
}

func (m *Manager) TestProxy(name string) (int, error) {
	testURL := "http://www.gstatic.com/generate_204"
	encodedName := url.PathEscape(name)
	apiPath := fmt.Sprintf("/proxies/%s/delay?timeout=5000&url=%s", encodedName, url.QueryEscape(testURL))
	
	data, err := m.apiRequest(http.MethodGet, apiPath, nil)
	if err != nil {
		return -1, err
	}

	var result map[string]interface{}
	if err := json.Unmarshal(data, &result); err != nil {
		return -1, err
	}

	if delay, ok := result["delay"].(float64); ok {
		return int(delay), nil
	}
	
	if errMsg, ok := result["message"].(string); ok {
		return -1, fmt.Errorf(errMsg)
	}
	
	return -1, fmt.Errorf("no delay in response")
}
