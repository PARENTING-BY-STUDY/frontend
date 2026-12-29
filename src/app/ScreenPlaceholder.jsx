import { useState } from 'react'
import { NavLink } from 'react-router'
import Button from '../components/Button'
import Dialog from '../components/Dialog'
import Loading from '../components/Loading'
import { SCREENS } from './screens'
import styles from './ScreenPlaceholder.module.css'

const GROUPS = Object.entries(Object.groupBy(SCREENS, ({ code }) => code[0]))

// 아직 만들지 않은 화면의 임시 자리. 모든 화면이 구현되면 지운다.
export default function ScreenPlaceholder({ code, name }) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const showLoading = () => {
    setLoading(true)
    setTimeout(() => setLoading(false), 1500)
  }

  return (
    <section className={styles.screen}>
      <div className={styles.paper}>
        <h1 className={styles.title}>
          {code} {name}
        </h1>
        <nav aria-label="화면 목록">
          {GROUPS.map(([group, screens]) => (
            <div key={group} className={styles.group}>
              <b>{group}</b>
              {screens.map((screen) => (
                <NavLink key={screen.path} to={screen.path} end className={styles.link}>
                  {screen.name}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className={styles.parts}>
          <Button primary onClick={() => setDialogOpen(true)}>
            대화상자
          </Button>
          <Button onClick={showLoading}>로딩</Button>
          <Button disabled>비활성</Button>
        </div>
      </div>
      {dialogOpen && (
        <Dialog
          title="연결 문제"
          onClose={() => setDialogOpen(false)}
          actions={[
            { label: '다시 시도', primary: true, onClick: () => setDialogOpen(false) },
            { label: '타이틀로', onClick: () => setDialogOpen(false) },
          ]}
        />
      )}
      {loading && <Loading />}
    </section>
  )
}
