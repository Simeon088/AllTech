import Icon from './Icon'

export default function Rating({ value }: { value: number }) {
  return <span className="rating-icons" role="img" aria-label={value.toLocaleString('bg-BG') + ' от 5'}>
    {[1,2,3,4,5].map(n => <span key={n} className={n <= Math.round(value) ? 'rated' : ''}><Icon name="star" /></span>)}
  </span>
}
