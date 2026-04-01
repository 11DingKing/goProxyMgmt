package config

import (
	"os"
	"strconv"
)

type Config struct {
	Env       string
	Port      int
	DBPath    string
	JWTSecret string
	AdminUser string
	AdminPass string
	Mihomo    MihomoConfig
}

type MihomoConfig struct {
	BinaryPath         string
	ConfigPath         string
	ExternalController string
	Secret             string
	MixedPort          int
}

func Load() (*Config, error) {
	cfg := &Config{
		Env:       getEnv("ENV", "development"),
		Port:      getEnvInt("PORT", 8080),
		DBPath:    getEnv("DB_PATH", "./data/proxyhub.db"),
		JWTSecret: getEnv("JWT_SECRET", "proxyhub-secret-key-change-in-production"),
		AdminUser: getEnv("ADMIN_USER", "admin"),
		AdminPass: getEnv("ADMIN_PASS", "admin123"),
		Mihomo: MihomoConfig{
			BinaryPath:         getEnv("MIHOMO_BINARY_PATH", "./mihomo/mihomo"),
			ConfigPath:         getEnv("MIHOMO_CONFIG_PATH", "./mihomo/config.yaml"),
			ExternalController: getEnv("MIHOMO_EXTERNAL_CONTROLLER", "127.0.0.1:9090"),
			Secret:             getEnv("MIHOMO_SECRET", ""),
			MixedPort:          getEnvInt("MIHOMO_MIXED_PORT", 7890),
		},
	}
	return cfg, nil
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

func getEnvInt(key string, defaultValue int) int {
	if value := os.Getenv(key); value != "" {
		if intVal, err := strconv.Atoi(value); err == nil {
			return intVal
		}
	}
	return defaultValue
}
