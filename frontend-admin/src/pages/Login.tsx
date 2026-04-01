import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Form, Input, Button, message } from 'antd'
import { User, Lock, Globe } from 'lucide-react'
import { useAuthStore } from '../stores/auth'
import { authApi } from '../services/api'

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const login = useAuthStore((state) => state.login)

  const onFinish = async (values: { username: string; password: string }) => {
    setLoading(true)
    try {
      const response = await authApi.login(values.username, values.password)
      const { token, username } = response.data.data
      login(token, username)
      message.success('登录成功')
      navigate('/dashboard')
    } catch (error: any) {
      message.error(error.response?.data?.error || '登录失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Aurora Background */}
      <div className="aurora-bg" />
      
      {/* Floating Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-cyan-500/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md mx-4">
        <div 
          className="glass-heavy rounded-2xl p-8 animate-slideUp"
          style={{
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          }}
        >
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
              style={{
                background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
                boxShadow: '0 0 30px rgba(99, 102, 241, 0.4)',
              }}
            >
              <Globe className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gradient mb-2">ProxyHub</h1>
            <p className="text-slate-400 text-sm">多账号代理配置管理平台</p>
          </div>

          {/* Form */}
          <Form
            name="login"
            onFinish={onFinish}
            autoComplete="off"
            size="large"
            layout="vertical"
          >
            <Form.Item
              name="username"
              rules={[{ required: true, message: '请输入用户名' }]}
            >
              <Input
                prefix={<User className="w-5 h-5 text-slate-500" />}
                placeholder="用户名"
                className="h-12"
                style={{
                  background: 'rgba(26, 32, 53, 0.8)',
                  borderColor: 'rgba(148, 163, 184, 0.1)',
                }}
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: '请输入密码' }]}
            >
              <Input.Password
                prefix={<Lock className="w-5 h-5 text-slate-500" />}
                placeholder="密码"
                className="h-12"
                style={{
                  background: 'rgba(26, 32, 53, 0.8)',
                  borderColor: 'rgba(148, 163, 184, 0.1)',
                }}
              />
            </Form.Item>

            <Form.Item className="mb-4">
              <Button 
                type="primary" 
                htmlType="submit" 
                loading={loading} 
                block
                className="h-12 text-base font-medium"
                style={{
                  background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)',
                  border: 'none',
                  boxShadow: '0 0 20px rgba(99, 102, 241, 0.4)',
                }}
              >
                {loading ? '登录中...' : '登 录'}
              </Button>
            </Form.Item>
          </Form>

        </div>

        {/* Version */}
        <div className="text-center mt-6">
          <p className="text-slate-600 text-xs">
            ProxyHub v1.0.0 · Powered by Mihomo
          </p>
        </div>
      </div>
    </div>
  )
}
