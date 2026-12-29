import Badge from '../../../components/Badge'
import Button from '../../../components/Button'
import styles from './SubscriptionTab.module.css'

export default function SubscriptionTab({ subscribed }) {
  return (
    <>
      <div className={styles.heading}>구독</div>
      <div className={styles.plans}>
        <div className={styles.plan}>
          <h3>무료 {!subscribed && <Badge>지금</Badge>}</h3>
          <ul>
            <li>자료 1개 · 10MB · PDF 50쪽</li>
            <li>엔딩 D 이하 · 1회</li>
            <li>수확제 4종목 전부</li>
          </ul>
        </div>
        <div className={`${styles.plan} ${styles.paid}`}>
          <h3>구독 {subscribed && <Badge className={styles.now}>지금</Badge>}</h3>
          <ul>
            <li>자료 10개 · 50MB · PDF 500쪽</li>
            <li>엔딩 S~F 전부 · 엔딩 후 새 딸</li>
            <li>수확제 4종목 전부</li>
          </ul>
          {/* 고도화 기능이라 자리만 두고 동작은 넣지 않는다. */}
          {subscribed ? (
            <Button aria-disabled="true">해지</Button>
          ) : (
            <Button primary aria-disabled="true">
              구독 시작 <Badge>고도화</Badge>
            </Button>
          )}
        </div>
      </div>
    </>
  )
}
