import { useEffect, useRef } from 'react'
import Button from '../../../components/Button'

// 채점 뒤 바로 Enter로 넘어갈 수 있게 초점을 받는다.
export default function NextButton({ onClick }) {
  const ref = useRef(null)
  useEffect(() => ref.current.focus(), [])
  return (
    <Button ref={ref} primary onClick={onClick}>
      다음
    </Button>
  )
}
