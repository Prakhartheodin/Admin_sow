import { useIntl } from "react-intl";
import { SidebarMenuItem } from "./SidebarMenuItem";

const SidebarMenuMain = ({ isCollapsed = false }) => {
  // const {userPermisson}=useContext(UserContext);
  const userPermisson = JSON.parse(sessionStorage.getItem("userPermisson"));
  const intl = useIntl();

  return (
    <>
      <SidebarMenuItem
        to="/dashboard"
        title={intl.formatMessage({ id: "MENU.DASHBOARD" })}
        fontIcon="bi-house-door"
        isCollapsed={isCollapsed}
      />

<SidebarMenuItem
        to="/vendors"
        title="B2B Users"
        fontIcon="bi-people"
        isCollapsed={isCollapsed}
      />

<SidebarMenuItem
        to="/b2b_orders"
        title="B2B Orders"
        fontIcon="bi-cart"
        isCollapsed={isCollapsed}
      />

        <SidebarMenuItem
        to="/users"
        title="B2C Users"
        fontIcon="bi-person"
        isCollapsed={isCollapsed}
      />
        <SidebarMenuItem
        to="/orders"
        title="B2C Orders"
        fontIcon="bi-bag"
        isCollapsed={isCollapsed}
      />


      

<SidebarMenuItem
        to="/categories"
        title="Categories"
        fontIcon="bi-folder"
        isCollapsed={isCollapsed}
      />

      <SidebarMenuItem
        to="/rates"
        title="Rates"
        fontIcon="bi-currency-dollar"
        isCollapsed={isCollapsed}
      />

    
     

    

      

      
       <SidebarMenuItem
        to="/mandi-rates"
        title="Master Mandi "
        fontIcon="bi-graph-up"
        isCollapsed={isCollapsed}
      />
      <SidebarMenuItem
        to="/market-rates"
        title="Market Rates"
        fontIcon="bi-bar-chart"
        isCollapsed={isCollapsed}
      />

<SidebarMenuItem
        to="/daily-rates"
        title="Daily Rates"
        fontIcon="bi-calendar-day"
        isCollapsed={isCollapsed}
      />

<SidebarMenuItem
        to="/plans"
        title="Plans"
        fontIcon="bi-file-earmark-text"
        isCollapsed={isCollapsed}
      />

      <SidebarMenuItem
        to="/sales"
        title="Sales"
        fontIcon="bi-receipt"
        isCollapsed={isCollapsed}
      />

     



      <SidebarMenuItem
        to="/accounts"
        title="Accounts"
        fontIcon="bi-gear"
        isCollapsed={isCollapsed}
      />

<SidebarMenuItem
        to="/notification"
        title="Notification "
        fontIcon="bi-bell"
        isCollapsed={isCollapsed}
      />





    </>
  );
};

export { SidebarMenuMain };
