export const PAYMENT_LABELS = {
  cod: 'Наложен платеж',
  bank: 'Банков превод',
  card: 'Карта (тестово)',
}

export type PaymentMethod = keyof typeof PAYMENT_LABELS

export const ORDER_STATUS_LABELS = {
  new: 'Нова',
  confirmed: 'Потвърдена',
  processing: 'В обработка',
  shipped: 'Изпратена',
  delivered: 'Доставена',
  completed: 'Завършена',
  cancelled: 'Отказана',
}
