package mihomo

// MihomoConfig Mihomo 配置文件结构
type MihomoConfig struct {
	MixedPort          int                      `yaml:"mixed-port,omitempty"`
	Port               int                      `yaml:"port,omitempty"`
	SocksPort          int                      `yaml:"socks-port,omitempty"`
	AllowLan           bool                     `yaml:"allow-lan"`
	Mode               string                   `yaml:"mode"`
	LogLevel           string                   `yaml:"log-level"`
	ExternalController string                   `yaml:"external-controller,omitempty"`
	Secret             string                   `yaml:"secret,omitempty"`
	DNS                *DNSConfig               `yaml:"dns,omitempty"`
	Proxies            []map[string]interface{} `yaml:"proxies,omitempty"`
	ProxyGroups        []ProxyGroupConfig       `yaml:"proxy-groups,omitempty"`
	Rules              []string                 `yaml:"rules,omitempty"`
}

type DNSConfig struct {
	Enable       bool     `yaml:"enable"`
	IPv6         bool     `yaml:"ipv6"`
	Listen       string   `yaml:"listen,omitempty"`
	EnhancedMode string   `yaml:"enhanced-mode,omitempty"`
	FakeIPRange  string   `yaml:"fake-ip-range,omitempty"`
	Nameserver   []string `yaml:"nameserver,omitempty"`
	Fallback     []string `yaml:"fallback,omitempty"`
}

type ProxyGroupConfig struct {
	Name     string   `yaml:"name"`
	Type     string   `yaml:"type"`
	Proxies  []string `yaml:"proxies,omitempty"`
	URL      string   `yaml:"url,omitempty"`
	Interval int      `yaml:"interval,omitempty"`
}

// DefaultConfig 默认配置
func DefaultConfig() *MihomoConfig {
	return &MihomoConfig{
		MixedPort:          7890,
		AllowLan:           true,
		Mode:               "rule",
		LogLevel:           "info",
		ExternalController: "0.0.0.0:9090",
		DNS: &DNSConfig{
			Enable:       true,
			IPv6:         false,
			EnhancedMode: "fake-ip",
			FakeIPRange:  "198.18.0.1/16",
			Nameserver: []string{
				"223.5.5.5",
				"119.29.29.29",
			},
			Fallback: []string{
				"8.8.8.8",
				"1.1.1.1",
			},
		},
		Proxies: []map[string]interface{}{},
		ProxyGroups: []ProxyGroupConfig{
			{
				Name:    "PROXY",
				Type:    "select",
				Proxies: []string{"DIRECT"},
			},
		},
		Rules: []string{
			"GEOIP,CN,DIRECT",
			"MATCH,PROXY",
		},
	}
}
