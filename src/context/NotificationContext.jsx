import { createContext, useContext, useEffect, useState } from 'react'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { useAuth } from './AuthContext'
import api from '../api/axios'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  // Charge le count initial depuis le backend
  useEffect(() => {
    if (!user?.token) return
    api.get('/notifications/unread/count')
      .then(res => setUnreadCount(res.data.data))
      .catch(() => {})
  }, [user?.token])

  // WebSocket pour les nouvelles notifications en temps réel
  useEffect(() => {
    if (!user?.token) return

    const client = new Client({
      webSocketFactory: () => new SockJS('http://localhost:8080/api/ws'),
      connectHeaders: {
        Authorization: `Bearer ${user.token}`,
      },
      onConnect: () => {
        client.subscribe('/user/queue/notifications', (message) => {
          const notification = JSON.parse(message.body)
          setNotifications((prev) => [notification, ...prev])
          setUnreadCount((prev) => prev + 1)
        })
      },
      onDisconnect: () => console.log('WebSocket disconnected'),
    })

    client.activate()
    return () => client.deactivate()
  }, [user?.token])

  const clearUnread = () => setUnreadCount(0)

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, clearUnread }}>
      {children}
    </NotificationContext.Provider>
  )
}

export function useNotifications() {
  return useContext(NotificationContext)
}