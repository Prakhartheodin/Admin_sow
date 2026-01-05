import clsx from 'clsx'
import {useEffect} from 'react'
import {ILayout, useLayout} from '../../core'
import {SidebarMenu} from './sidebar-menu/SidebarMenu'
import { SidebarLogo } from './SidebarLogo'
import { toAbsoluteUrl } from '../../../helpers'
import { ThemColor } from '../../../../app/Them/ThemColor'
import AnimatedList from './AnimatedList'
import { useSidebarContext } from './SidebarContext'
import './Sidebar.css'

const Sidebar = () => {
  const {config} = useLayout()
  const { isCollapsed, toggleCollapse } = useSidebarContext()

  useEffect(() => {
    updateDOM(config)
  }, [config])

  // Force width update when collapsed state changes and prevent Metronic from overriding
  useEffect(() => {
    const sidebarElement = document.getElementById('kt_app_sidebar')
    if (sidebarElement) {
      // Remove any minimize attributes that might interfere
      sidebarElement.removeAttribute('data-kt-app-sidebar-minimize')
      document.body.removeAttribute('data-kt-app-sidebar-minimize')
      
      // Set width directly via inline style (already done, but ensure it persists)
      if (isCollapsed) {
        sidebarElement.style.width = '104px'
        sidebarElement.style.maxWidth = '104px'
        sidebarElement.style.minWidth = '104px'
      } else {
        sidebarElement.style.width = '22%'
        sidebarElement.style.maxWidth = '22%'
        sidebarElement.style.minWidth = '22%'
      }
      
      // Override CSS variable if it exists
      sidebarElement.style.setProperty('--kt-app-sidebar-width', isCollapsed ? '104px' : '22%', 'important')
    }
  }, [isCollapsed])

  if (!config.app?.sidebar?.display) {
    return null
  }

  const items = ['Item 1', 'Item 2', 'Item 3', 'Item 4', 'Item 5', 'Item 6', 'Item 7', 'Item 8', 'Item 9', 'Item 10'];

  return (
    <div 
      id='kt_app_sidebar' 
      className={clsx('app-sidebar', config.app?.sidebar?.default?.class)} 
      style={{
        background: `linear-gradient(135deg, rgba(30, 41, 59, 0.8) 0%, rgba(51, 65, 85, 0.7) 50%, rgba(15, 23, 42, 0.9) 100%)`,
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        borderRight: '1px solid rgba(255, 255, 255, 0.1)',
        boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        width: isCollapsed ? '104px' : '22%',
        maxWidth: isCollapsed ? '104px' : '22%',
        minWidth: isCollapsed ? '104px' : '22%',
        transition: 'width 0.3s ease-in-out, max-width 0.3s ease-in-out, min-width 0.3s ease-in-out, background 0.3s ease-in-out',
        overflow: 'hidden',
        position: 'relative',
        flexShrink: 0,
        margin: 0,
        padding: 0,
        marginLeft: 0,
        marginRight: 0,
        '--sidebar-custom-width': isCollapsed ? '104px' : '22%',
      } as React.CSSProperties}
    >
      {/* Collapse/Expand Button */}
      <button
        onClick={toggleCollapse}
        aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          color: 'white',
          cursor: 'pointer',
          padding: '8px',
          borderRadius: '8px',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '20px',
          transition: 'all 0.3s ease-in-out',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
          e.currentTarget.style.transform = 'scale(1.05)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
          e.currentTarget.style.transform = 'scale(1)';
        }}
      >
        <i className={isCollapsed ? 'bi bi-chevron-right' : 'bi bi-chevron-left'}></i>
      </button>

      <div style={{
        marginTop: isCollapsed ? "60px" : "20px", 
        paddingTop: isCollapsed ? "8px" : "0",
        marginBottom: isCollapsed ? "16px" : "8px",
        paddingBottom: isCollapsed ? "8px" : "0"
      }}>
        <SidebarLogo isCollapsed={isCollapsed} />
      </div>
 
      <SidebarMenu isCollapsed={isCollapsed} />
      
      {!isCollapsed && (
        <AnimatedList
          items={items}
          onItemSelect={(item, index) => console.log(item, index)}
          showGradients={true}
          enableArrowNavigation={true}
          displayScrollbar={true}
        />
      )}
    </div>
  )
}

const updateDOM = (config: ILayout) => {
  // Don't set minimize attributes - we handle collapse ourselves
  // if (config.app?.sidebar?.default?.minimize?.desktop?.enabled) {
  //   if (config.app?.sidebar?.default?.minimize?.desktop?.default) {
  //     document.body.setAttribute('data-kt-app-sidebar-minimize', 'on')
  //   }

  //   if (config.app?.sidebar?.default?.minimize?.desktop?.hoverable) {
  //     document.body.setAttribute('data-kt-app-sidebar-hoverable', 'true')
  //   }
  // }

  if (config.app?.sidebar?.default?.minimize?.mobile?.enabled) {
    if (config.app?.sidebar?.default?.minimize?.mobile?.default) {
      document.body.setAttribute('data-kt-app-sidebar-minimize-mobile', 'on')
    }

    if (config.app?.sidebar?.default?.minimize?.mobile?.hoverable) {
      document.body.setAttribute('data-kt-app-sidebar-hoverable-mobile', 'true')
    }
  }

  if (config.app?.sidebar?.default?.collapse?.desktop?.enabled) {
    if (config.app?.sidebar?.default?.collapse?.desktop?.default) {
      document.body.setAttribute('data-kt-app-sidebar-collapse', 'on')
    }
  }

  if (config.app?.sidebar?.default?.collapse?.mobile?.enabled) {
    if (config.app?.sidebar?.default?.collapse?.mobile?.default) {
      document.body.setAttribute('data-kt-app-sidebar-collapse-mobile', 'on')
    }
  }

  if (config.app?.sidebar?.default?.push) {
    if (config.app?.sidebar?.default?.push?.header) {
      document.body.setAttribute('data-kt-app-sidebar-push-header', 'true')
    }

    if (config.app?.sidebar?.default?.push?.toolbar) {
      document.body.setAttribute('data-kt-app-sidebar-push-toolbar', 'true')
    }

    if (config.app?.sidebar?.default?.push?.footer) {
      document.body.setAttribute('data-kt-app-sidebar-push-footer', 'true')
    }
  }

  if (config.app?.sidebar?.default?.stacked) {
    document.body.setAttribute('app-sidebar-stacked', 'true')
  }

  document.body.setAttribute('data-kt-app-sidebar-enabled', 'true')
  document.body.setAttribute(
    'data-kt-app-sidebar-fixed',
    config.app?.sidebar?.default?.fixed?.desktop?.toString() || ''
  )

  const appSidebarDefaultDrawerEnabled = config.app?.sidebar?.default?.drawer?.enabled
  let appSidebarDefaultDrawerAttributes: {[attrName: string]: string} = {}
  if (appSidebarDefaultDrawerEnabled) {
    appSidebarDefaultDrawerAttributes = config.app?.sidebar?.default?.drawer?.attributes as {
      [attrName: string]: string
    }
  }

  const appSidebarDefaultStickyEnabled = config.app?.sidebar?.default?.sticky?.enabled
  let appSidebarDefaultStickyAttributes: {[attrName: string]: string} = {}
  if (appSidebarDefaultStickyEnabled) {
    appSidebarDefaultStickyAttributes = config.app?.sidebar?.default?.sticky?.attributes as {
      [attrName: string]: string
    }
  }

  setTimeout(() => {
    const sidebarElement = document.getElementById('kt_app_sidebar')
    // sidebar
    if (sidebarElement) {
      const sidebarAttributes = sidebarElement
        .getAttributeNames()
        .filter((t) => t.indexOf('data-') > -1)
      sidebarAttributes.forEach((attr) => sidebarElement.removeAttribute(attr))

      // Prevent minimize attribute from being set (we handle collapse ourselves)
      if (sidebarElement.hasAttribute('data-kt-app-sidebar-minimize')) {
        sidebarElement.removeAttribute('data-kt-app-sidebar-minimize')
      }

      if (appSidebarDefaultDrawerEnabled) {
        for (const key in appSidebarDefaultDrawerAttributes) {
          if (appSidebarDefaultDrawerAttributes.hasOwnProperty(key)) {
            sidebarElement.setAttribute(key, appSidebarDefaultDrawerAttributes[key])
          }
        }
      }

      if (appSidebarDefaultStickyEnabled) {
        for (const key in appSidebarDefaultStickyAttributes) {
          if (appSidebarDefaultStickyAttributes.hasOwnProperty(key)) {
            sidebarElement.setAttribute(key, appSidebarDefaultStickyAttributes[key])
          }
        }
      }
    }
  }, 0)
}

export {Sidebar}
