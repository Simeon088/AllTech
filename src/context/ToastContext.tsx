import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import Icon from '../components/Icon'
import { createPortal } from 'react-dom'

type Notice = string | { productName: string }
const ToastContext = createContext<(message: Notice) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<Notice | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const dismiss = useCallback(() => {
    window.clearTimeout(timer.current)
    setMsg(null)
  }, [])
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const toast = useCallback((message: Notice) => {
    setMsg(message)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(dismiss, typeof message === 'string' ? 2000 : 4000)
  }, [dismiss])

  const cartSlot = msg && typeof msg !== 'string' ? document.getElementById('cart-notice-slot') : null
  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div role="status" aria-atomic="true">
        {typeof msg === 'string' && <div className="toast">{msg}</div>}
      </div>
      {cartSlot && msg && typeof msg !== 'string' && createPortal(
          <div className="cart-notice">
            <Icon name="check" />
            <span><strong>{msg.productName}</strong> беше успешно добавен в количката.</span>
            <button type="button" aria-label="Затвори известието" onClick={dismiss}><Icon name="close" /></button>
          </div>,
          cartSlot
      )}
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
