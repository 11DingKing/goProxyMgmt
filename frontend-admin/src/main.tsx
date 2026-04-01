import React from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ConfigProvider, theme } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import App from './App'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

const customTheme = {
  algorithm: theme.darkAlgorithm,
  token: {
    colorPrimary: '#6366F1',
    colorPrimaryHover: '#818CF8',
    colorPrimaryActive: '#4F46E5',
    colorBgContainer: '#0F1629',
    colorBgElevated: '#1A2035',
    colorBgLayout: '#0A0E1A',
    colorBgSpotlight: '#242B42',
    colorText: '#F8FAFC',
    colorTextSecondary: '#94A3B8',
    colorTextTertiary: '#64748B',
    colorTextDisabled: '#475569',
    colorBorder: 'rgba(148, 163, 184, 0.1)',
    colorBorderSecondary: 'rgba(148, 163, 184, 0.05)',
    colorSuccess: '#10B981',
    colorWarning: '#F59E0B',
    colorError: '#EF4444',
    colorInfo: '#3B82F6',
    borderRadius: 8,
    borderRadiusLG: 12,
    borderRadiusSM: 4,
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'PingFang SC', sans-serif",
    controlHeight: 44,
    controlHeightLG: 52,
    controlHeightSM: 36,
  },
  components: {
    Card: {
      borderRadiusLG: 16,
    },
    Button: {
      primaryShadow: '0 0 20px rgba(99, 102, 241, 0.4)',
    },
    Table: {
      headerBg: '#1A2035',
      rowHoverBg: '#242B42',
    },
    Menu: {
      darkItemBg: 'transparent',
      darkItemSelectedBg: 'rgba(99, 102, 241, 0.15)',
      darkItemHoverBg: 'rgba(99, 102, 241, 0.1)',
    },
    Input: {
      activeBorderColor: '#6366F1',
      hoverBorderColor: 'rgba(99, 102, 241, 0.5)',
    },
    Modal: {
      borderRadiusLG: 16,
    },
  },
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <ConfigProvider locale={zhCN} theme={customTheme}>
        <App />
      </ConfigProvider>
    </QueryClientProvider>
  </React.StrictMode>,
)
