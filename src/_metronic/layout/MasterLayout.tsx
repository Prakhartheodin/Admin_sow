import {useEffect} from 'react'
import {Outlet, useLocation} from 'react-router-dom'
import {HeaderWrapper} from './components/header'

import {ScrollTop} from './components/scroll-top'
import {Content} from './components/content'
import {FooterWrapper} from './components/footer'
import {Sidebar} from './components/sidebar'
import { SidebarProvider, useSidebarContext } from './components/sidebar/SidebarContext'
import {
  DrawerMessenger,
  
  InviteUsers,
  UpgradePlan,
  ThemeModeProvider,
} from '../partials'
import {PageDataProvider} from './core'
import {reInitMenu} from '../helpers'
import {ToolbarWrapper} from './components/toolbar'

const MainContent = () => {
  const { isCollapsed } = useSidebarContext();
  
  return (
    <div 
      className='app-main flex-column flex-row-fluid' 
      id='kt_app_main'
      style={{
        width: isCollapsed ? 'calc(100% - 64px)' : 'calc(100% - 22%)',
        marginLeft: isCollapsed ? '64px' : '22%',
        transition: 'width 0.3s ease-in-out, margin-left 0.3s ease-in-out',
        flex: '1 1 auto',
        minWidth: 0,
        marginTop: 0,
        marginRight: 0,
        marginBottom: 0,
        padding: 0,
        boxSizing: 'border-box',
      }}
    >
      <div className='d-flex flex-column flex-column-fluid'>
        {/* <ToolbarWrapper /> */}
        <Content>
          <Outlet />
        </Content>
      </div>
      {/* <FooterWrapper /> */}
    </div>
  )
}

const MasterLayoutContent = () => {
  const location = useLocation()
  useEffect(() => {
    reInitMenu()
  }, [location.key])

  return (
    <>
      <div className='d-flex flex-column flex-root app-root' id='kt_app_root'>
        <div className='app-page flex-column flex-column-fluid' id='kt_app_page'>
          <HeaderWrapper />
          <Sidebar />
          <div className='app-wrapper d-flex flex-row' id='kt_app_wrapper' style={{ position: 'relative', width: '100%', marginLeft: 0, marginRight: 0, marginTop: 'var(--kt-app-header-height, 60px)', marginBottom: 0, padding: 0, gap: 0 }}>
            <MainContent />
          </div>
        </div>
      </div>

      {/* begin:: Drawers */}
      <DrawerMessenger />
      {/* end:: Drawers */}

      {/* begin:: Modals */}
      <InviteUsers />
      <UpgradePlan />
      {/* end:: Modals */}
      <ScrollTop />
    </>
  )
}

const MasterLayout = () => {
  return (
    <PageDataProvider>
      <ThemeModeProvider>
        <SidebarProvider>
          <MasterLayoutContent />
        </SidebarProvider>
      </ThemeModeProvider>
    </PageDataProvider>
  )
}

export {MasterLayout}
