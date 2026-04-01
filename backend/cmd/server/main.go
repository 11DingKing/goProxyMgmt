package main

import (
	"fmt"
	"log"
	"os"
	"os/signal"
	"syscall"

	"proxyhub/internal/config"
	"proxyhub/internal/handler"
	"proxyhub/internal/middleware"
	"proxyhub/internal/mihomo"
	"proxyhub/internal/model"
	"proxyhub/internal/service"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	// 加载配置
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("Failed to load config: %v", err)
	}

	// 初始化数据库
	db, err := model.InitDB(cfg.DBPath)
	if err != nil {
		log.Fatalf("Failed to init database: %v", err)
	}

	// 初始化 Mihomo 管理器
	mihomoMgr := mihomo.NewManager(cfg.Mihomo)
	if err := mihomoMgr.Start(); err != nil {
		log.Printf("Warning: Failed to start Mihomo: %v", err)
	}

	// 初始化服务层
	configSvc := service.NewConfigService(db, mihomoMgr)
	userSvc := service.NewUserService(db, mihomoMgr, configSvc)
	proxySvc := service.NewProxyService(db, mihomoMgr, configSvc)
	ruleSvc := service.NewRuleService(db, mihomoMgr, configSvc)
	systemSvc := service.NewSystemService(db, mihomoMgr, cfg)

	// 初始化处理器
	userHandler := handler.NewUserHandler(userSvc)
	proxyHandler := handler.NewProxyHandler(proxySvc)
	ruleHandler := handler.NewRuleHandler(ruleSvc)
	systemHandler := handler.NewSystemHandler(systemSvc)
	authHandler := handler.NewAuthHandler(cfg)

	// 设置 Gin 模式
	if cfg.Env == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	// 创建路由
	r := gin.New()
	r.Use(gin.Recovery())
	r.Use(middleware.Logger())
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"*"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	// 静态文件服务 (前端)
	r.Static("/assets", "./static/assets")
	r.StaticFile("/", "./static/index.html")
	r.StaticFile("/favicon.ico", "./static/favicon.ico")
	r.NoRoute(func(c *gin.Context) {
		c.File("./static/index.html")
	})

	// API 路由
	api := r.Group("/api/v1")
	{
		// 健康检查
		api.GET("/health", systemHandler.Health)

		// 认证
		api.POST("/auth/login", authHandler.Login)

		// 需要认证的路由
		protected := api.Group("")
		protected.Use(middleware.Auth(cfg.JWTSecret))
		{
			// 用户管理
			users := protected.Group("/users")
			{
				users.GET("", userHandler.List)
				users.POST("", userHandler.Create)
				users.GET("/:id", userHandler.Get)
				users.PUT("/:id", userHandler.Update)
				users.DELETE("/:id", userHandler.Delete)
				users.PATCH("/:id/toggle", userHandler.Toggle)
			}

			// 代理节点
			proxies := protected.Group("/proxies")
			{
				proxies.GET("", proxyHandler.List)
				proxies.POST("", proxyHandler.Create)
				proxies.GET("/:id", proxyHandler.Get)
				proxies.PUT("/:id", proxyHandler.Update)
				proxies.DELETE("/:id", proxyHandler.Delete)
				proxies.POST("/test", proxyHandler.TestLatency)
				proxies.POST("/import", proxyHandler.ImportSubscription)
			}

			// 代理组
			groups := protected.Group("/proxy-groups")
			{
				groups.GET("", proxyHandler.ListGroups)
				groups.POST("", proxyHandler.CreateGroup)
				groups.PUT("/:id", proxyHandler.UpdateGroup)
				groups.DELETE("/:id", proxyHandler.DeleteGroup)
			}

			// 路由规则
			rules := protected.Group("/rules")
			{
				rules.GET("", ruleHandler.List)
				rules.POST("", ruleHandler.Create)
				rules.PUT("/:id", ruleHandler.Update)
				rules.DELETE("/:id", ruleHandler.Delete)
				rules.POST("/test", ruleHandler.TestMatch)
				rules.PUT("/reorder", ruleHandler.Reorder)
			}

			// 用户-代理映射
			protected.GET("/user-proxies", ruleHandler.ListUserProxies)
			protected.POST("/user-proxies", ruleHandler.SetUserProxy)

			// 系统管理
			system := protected.Group("/system")
			{
				system.GET("/status", systemHandler.Status)
				system.GET("/stats", systemHandler.Stats)
				system.POST("/reload", systemHandler.Reload)
				system.GET("/logs", systemHandler.Logs)
				system.POST("/backup", systemHandler.Backup)
				system.POST("/restore", systemHandler.Restore)
				system.GET("/config", systemHandler.GetConfig)
				system.PUT("/config", systemHandler.UpdateConfig)
			}
		}
	}

	// 启动服务器
	go func() {
		addr := fmt.Sprintf(":%d", cfg.Port)
		fmt.Println("")
		fmt.Println("╔════════════════════════════════════════════════════════════╗")
		fmt.Println("║                                                            ║")
		fmt.Println("║     ██████╗ ██████╗  ██████╗ ██╗  ██╗██╗   ██╗██████╗      ║")
		fmt.Println("║     ██╔══██╗██╔══██╗██╔═══██╗╚██╗██╔╝╚██╗ ██╔╝██╔══██╗     ║")
		fmt.Println("║     ██████╔╝██████╔╝██║   ██║ ╚███╔╝  ╚████╔╝ ██████╔╝     ║")
		fmt.Println("║     ██╔═══╝ ██╔══██╗██║   ██║ ██╔██╗   ╚██╔╝  ██╔══██╗     ║")
		fmt.Println("║     ██║     ██║  ██║╚██████╔╝██╔╝ ██╗   ██║   ██████╔╝     ║")
		fmt.Println("║     ╚═╝     ╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═╝   ╚═╝   ╚═════╝      ║")
		fmt.Println("║                                                            ║")
		fmt.Println("╠════════════════════════════════════════════════════════════╣")
		fmt.Println("║                                                            ║")
		fmt.Println("║                  ✓ Startup Success                         ║")
		fmt.Println("║                                                            ║")
		fmt.Printf("║   Frontend:  http://localhost:%-5d                        ║\n", cfg.Port)
		fmt.Printf("║   API:       http://localhost:%d/api/v1                   ║\n", cfg.Port)
		fmt.Println("║   Proxy:     http://localhost:7890                         ║")
		fmt.Println("║                                                            ║")
		fmt.Println("╚════════════════════════════════════════════════════════════╝")
		fmt.Println("")
		log.Printf("[INFO] Server listening on %s", addr)
		if err := r.Run(addr); err != nil {
			log.Fatalf("Failed to start server: %v", err)
		}
	}()

	// 优雅关闭
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	log.Println("Shutting down server...")
	mihomoMgr.Stop()
	log.Println("Server exited")
}
