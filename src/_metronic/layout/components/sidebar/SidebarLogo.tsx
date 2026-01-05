import {Link} from 'react-router-dom'
import clsx from 'clsx'
import {KTSVG, toAbsoluteUrl} from '../../../helpers'
import {useLayout} from '../../core'

type SidebarLogoProps = {
  isCollapsed?: boolean
}

const SidebarLogo = ({ isCollapsed = false }: SidebarLogoProps) => {
  const {config} = useLayout()
  const appSidebarDefaultMinimizeDesktopEnabled =
    config?.app?.sidebar?.default?.minimize?.desktop?.enabled
  const appSidebarDefaultCollapseDesktopEnabled =
    config?.app?.sidebar?.default?.collapse?.desktop?.enabled
  const toggleType = appSidebarDefaultCollapseDesktopEnabled
    ? 'collapse'
    : appSidebarDefaultMinimizeDesktopEnabled
    ? 'minimize'
    : ''
  const toggleState = appSidebarDefaultMinimizeDesktopEnabled ? 'active' : ''
  const appSidebarDefaultMinimizeDefault = config.app?.sidebar?.default?.minimize?.desktop?.default
  return (
    <div 
      className='app-sidebar-logo px-6' 
      id='kt_app_sidebar_logo'
      style={{
        padding: isCollapsed ? '16px 20px' : '20px 24px',
        marginBottom: isCollapsed ? '12px' : '8px',
        marginTop: isCollapsed ? '0' : '0',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <Link 
        to='/dashboard'
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: isCollapsed ? '0' : '12px',
          padding: isCollapsed ? '10px' : '12px',
          borderRadius: '12px',
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          transition: 'all 0.3s ease-in-out',
          textDecoration: 'none',
          width: isCollapsed ? '64px' : 'auto',
          height: isCollapsed ? '64px' : 'auto',
          minWidth: isCollapsed ? '64px' : 'auto',
          minHeight: isCollapsed ? '64px' : 'auto',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
          e.currentTarget.style.transform = 'scale(1.02)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
          e.currentTarget.style.transform = 'scale(1)';
        }}
      >
        {isCollapsed ? (
          // Show minimized logo when collapsed
          <img
            alt='Logo'
            src={toAbsoluteUrl('/media/logos/Logo_1.png')}
            style={{
              width: '28px',
              height: '28px',
              objectFit: 'contain',
              display: 'block',
            }}
          />
        ) : (
          // Show full logo when expanded
          <>
            {config.layoutType === 'dark-sidebar' ? (
              <img
                alt='Logo'
                src={toAbsoluteUrl('/media/logos/Logo_2.png')}
                className='h-55px app-sidebar-logo-default'
                style={{
                  display: 'block',
                }}
              />
            ) : (
              <>
                <img
                  alt='Logo'
                  src={toAbsoluteUrl('/media/logos/Logo_1.png')}
                  className='h-55px app-sidebar-logo-default theme-light-show'
                  style={{
                    display: 'block',
                  }}
                />
                <img
                  alt='Logo'
                  src={toAbsoluteUrl('/media/logos/Logo_1.png')}
                  className='h-55px app-sidebar-logo-default theme-dark-show'
                  style={{
                    display: 'block',
                  }}
                />
              </>
            )}
          </>
        )}
      </Link>

    </div>
  )
}

export {SidebarLogo}
