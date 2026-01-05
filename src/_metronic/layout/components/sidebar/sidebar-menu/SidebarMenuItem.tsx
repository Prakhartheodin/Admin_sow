import {FC, useState} from 'react'
import clsx from 'clsx'
import {Link} from 'react-router-dom'
import {useLocation} from 'react-router'
import {checkIsActive, KTSVG, WithChildren} from '../../../../helpers'
import {useLayout} from '../../../core'
import SVG from 'react-inlinesvg'
type Props = {
  to: string
  title: string
  icon?: any
  fontIcon?: string
  hasBullet?: boolean
  isCollapsed?: boolean
}

const SidebarMenuItem: FC<Props & WithChildren> = ({
  children,
  to,
  title,
  icon,
  fontIcon,
  hasBullet = false,
  isCollapsed = false,
}) => {
  const {pathname} = useLocation()
  const isActive = checkIsActive(pathname, to)
  const {config} = useLayout()
  const {app} = config

  const [isHovered, setIsHovered] = useState(false);

  const linkStyle = {
    color: isActive ? '#fff' : isHovered ? 'orange' : '#fff',
    fontSize:"18px",
    fontWeight:"bold",
    marginTop:"3px",
    marginLeft:"3px",
  };

  let iconStyle = {
    color: isActive ? '#fff' : isHovered ? 'teal' : 'black',
  };

  return (
    <div className={`menu-item ${isActive ? 'active' : ''}`} style={{marginTop:"20px", padding: '0 12px'}}>
    <Link
      className={clsx('menu-link without-sub', { active: isActive })}
      to={to}
      style={{
        ...linkStyle,
        background: isActive 
          ? 'rgba(255, 255, 255, 0.15)' 
          : isHovered 
            ? 'rgba(255, 255, 255, 0.08)' 
            : 'transparent',
        backdropFilter: isActive || isHovered ? 'blur(10px)' : 'none',
        WebkitBackdropFilter: isActive || isHovered ? 'blur(10px)' : 'none',
        borderRadius: '12px',
        padding: '12px 16px',
        border: isActive 
          ? '1px solid rgba(255, 255, 255, 0.2)' 
          : isHovered 
            ? '1px solid rgba(255, 255, 255, 0.1)' 
            : '1px solid transparent',
        transition: 'all 0.3s ease-in-out',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        boxShadow: isActive 
          ? '0 4px 12px rgba(0, 0, 0, 0.15)' 
          : isHovered 
            ? '0 2px 8px rgba(0, 0, 0, 0.1)' 
            : 'none',
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {hasBullet && (
        <span className="menu-bullet">
          <span className="bullet bullet-dot"></span>
        </span>
      )}
      {fontIcon && (
        <span className="menu-icon">
          <i className={clsx('bi', fontIcon)} style={{ fontSize: '24px', color: isActive ? '#fff' : isHovered ? 'orange' : '#fff' }}></i>
        </span>
      )}
      {icon && !fontIcon && (
        <span className="menu-icon">
          {icon}
        </span>
      )}
      {!isCollapsed && (
        <>
          <span className="menu-title" style={linkStyle}>
            {title}
          </span>
          <span className="menu-arrow"></span>
        </>
      )}
    </Link>
    {children}
  </div>
  )
}

export {SidebarMenuItem}
