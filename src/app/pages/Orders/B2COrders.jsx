import {
  Box,
  Button,
  Card,
  CardContent,
  Tab,
  InputAdornment,
  Tabs,
  Typography,
  TextField,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import PropTypes from "prop-types";
import { createTheme } from "@mui/material/styles";
import { ThemeProvider } from "@mui/material/styles";
import SearchIcon from "@mui/icons-material/Search";
import { useNavigate } from "react-router-dom";
import { Base_url } from "../../Config/BaseUrl";
import axios from "axios";
import BorderColorIcon from "@mui/icons-material/BorderColor";
import DeleteIcon from "@mui/icons-material/Delete";
import RemoveRedEyeIcon from "@mui/icons-material/RemoveRedEye";
import { GenralTabel } from "../../TabelComponents/GenralTable";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  minWidth: "500px",
  bgcolor: "background.paper",
  borderRadius: "10px",
  boxShadow: 24,
  p: 2,
};
const orangeTheme = createTheme({
  palette: {
    primary: {
      main: "#EE731B", // Set the main color to your desired shade of orange
    },
  },
});

function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 0 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

CustomTabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired,
};

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}
export const B2COrders = () => {
  const navigate = useNavigate();
  const tableStyle = {
    width: "100%",
    borderCollapse: "collapse",
  };

  const thTdStyle = {
    fontSize: "16px",
    textAlign: "center",
    padding: "8px",
  };
  const [value, setValue] = useState(0);
  const [searchInput, setSearchInput] = useState("");

  // Filter states
  const [filters, setFilters] = useState({
    status: 'all', // 'all', 'New', 'Pending', 'Rejected', 'Completed', 'Cancelled'
    category: 'all', // 'all' or specific category name
    subCategory: 'all', // 'all' or specific subCategory name
    sortBy: 'date-desc', // 'date-desc', 'date-asc', 'amount-desc', 'amount-asc', 'orderNo-asc', 'orderNo-desc'
  });

  const [open, setOpen] = useState(false);
  const [OrdersData, setOrderData] = useState([]);
  const [deleteId, setDeleteId] = useState(null);
  const [update, setupdate] = useState(0);
  const [open1, setOpen1] = useState(false);
  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setSelectedOrderData(null);
  };
  const [SelectedOrderData, setSelectedOrderData] = useState(null);
  const [users, setUsers] = useState([]); // Ensure initial state is an empty array
  const [selectedUsers, setSelectedUsers] = useState({}); // State to store selected user for each order

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };
  const handleChangetabs = (event, newValue) => {
    setValue(newValue);
    // Reset filters when switching tabs for better UX
    setSearchInput("");
    setFilters({
      status: 'all',
      category: 'all',
      subCategory: 'all',
      sortBy: 'date-desc',
    });
  };

  // Get unique categories from all orders (from items array)
  const getAllCategories = () => {
    const categorySet = new Set();
    OrdersData.forEach((order) => {
      if (order.items && Array.isArray(order.items)) {
        order.items.forEach((item) => {
          if (item.category) {
            categorySet.add(item.category);
          }
        });
      }
    });
    return Array.from(categorySet).sort();
  };

  // Get unique subcategories from all orders (from items array)
  const getAllSubCategories = () => {
    const subCategorySet = new Set();
    OrdersData.forEach((order) => {
      if (order.items && Array.isArray(order.items)) {
        order.items.forEach((item) => {
          if (item.subCategory) {
            subCategorySet.add(item.subCategory);
          }
        });
      }
    });
    return Array.from(subCategorySet).sort();
  };

  // Filter function
  const applyFilters = (data) => {
    if (!data || data.length === 0) return [];

    let filtered = [...data];

    // Filter by tab (Incoming Orders vs Assigned)
    if (value === 1) {
      // Assigned tab - show orders that are assigned to a B2B user (orderTo exists and is populated)
      filtered = filtered.filter((order) => {
        // When orderTo is populated, it will be an object with 'name' property
        // When orderTo is null/undefined, it means not assigned
        return order.orderTo && 
               typeof order.orderTo === 'object' && 
               order.orderTo.name !== undefined &&
               order.orderTo.name !== null;
      });
    } else {
      // Incoming Orders tab - show orders that are NOT assigned yet (orderTo is null/undefined or not populated)
      filtered = filtered.filter((order) => {
        // Order is incoming if orderTo is null, undefined, or doesn't have name property
        return !order.orderTo || 
               typeof order.orderTo !== 'object' ||
               !order.orderTo.name ||
               order.orderTo.name === null;
      });
    }

    // Search filter (orderNo, orderBy name, orderTo name, categories from items)
    if (searchInput.trim()) {
      const searchLower = searchInput.toLowerCase().trim();
      filtered = filtered.filter((order) => {
        // Handle orderNo
        const orderNo = order.orderNo ? String(order.orderNo).toLowerCase() : '';
        
        // Handle orderBy - could be object with firstName/lastName or just the ID
        let orderByName = '';
        if (order.orderBy) {
          if (typeof order.orderBy === 'object') {
            const firstName = order.orderBy.firstName || '';
            const lastName = order.orderBy.lastName || '';
            orderByName = `${firstName} ${lastName}`.trim().toLowerCase();
          } else if (typeof order.orderBy === 'string') {
            orderByName = String(order.orderBy).toLowerCase();
          }
        }
        
        // Handle orderTo - could be object with name property or just the ID
        let orderToName = '';
        if (order.orderTo) {
          if (typeof order.orderTo === 'object' && order.orderTo.name) {
            orderToName = String(order.orderTo.name).toLowerCase();
          } else if (typeof order.orderTo === 'string') {
            orderToName = String(order.orderTo).toLowerCase();
          }
        }
        
        // Handle categories and subcategories from items array
        const categories = order.items && Array.isArray(order.items)
          ? order.items.map(item => (item.category || '').toLowerCase()).join(' ')
          : '';
        
        const subCategories = order.items && Array.isArray(order.items)
          ? order.items.map(item => (item.subCategory || '').toLowerCase()).join(' ')
          : '';
        
        // Handle totalPrice (amount) - from order level (already calculated in schema)
        const totalPrice = order.totalPrice ? String(order.totalPrice).toLowerCase() : '';
        
        // Handle location
        const location = order.location && typeof order.location === 'object' && order.location.googleAddress
          ? order.location.googleAddress.toLowerCase()
          : '';
        
        return (
          orderNo.includes(searchLower) ||
          orderByName.includes(searchLower) ||
          orderToName.includes(searchLower) ||
          categories.includes(searchLower) ||
          subCategories.includes(searchLower) ||
          totalPrice.includes(searchLower) ||
          location.includes(searchLower)
        );
      });
    }

    // Status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter((order) => {
        return order.orderStatus === filters.status;
      });
    }

    // Category filter (from items array)
    if (filters.category !== 'all') {
      filtered = filtered.filter((order) => {
        if (order.items && Array.isArray(order.items)) {
          return order.items.some((item) => item.category === filters.category);
        }
        return false;
      });
    }

    // SubCategory filter (from items array)
    if (filters.subCategory !== 'all') {
      filtered = filtered.filter((order) => {
        if (order.items && Array.isArray(order.items)) {
          return order.items.some((item) => item.subCategory === filters.subCategory);
        }
        return false;
      });
    }

    // Sort
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'date-desc':
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        case 'date-asc':
          return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
        case 'amount-desc':
          // totalPrice is already calculated at order level in schema
          const amountB = b.totalPrice || 0;
          const amountA = a.totalPrice || 0;
          return amountB - amountA;
        case 'amount-asc':
          // totalPrice is already calculated at order level in schema
          const amountB2 = b.totalPrice || 0;
          const amountA2 = a.totalPrice || 0;
          return amountA2 - amountB2;
        case 'orderNo-asc':
          return (a.orderNo || '').localeCompare(b.orderNo || '');
        case 'orderNo-desc':
          return (b.orderNo || '').localeCompare(a.orderNo || '');
        default:
          return 0;
      }
    });

    return filtered;
  };

  const handleFilterChange = (filterName, value) => {
    setFilters((prev) => ({
      ...prev,
      [filterName]: value,
    }));
  };

  const handleResetFilter = () => {
    setSearchInput("");
    setFilters({
      status: 'all',
      category: 'all',
      subCategory: 'all',
      sortBy: 'date-desc',
    });
  };

  const createOrder = async (from, to, details, totalAmount, status) => {
    try {
      const response = await axios.post(`${Base_url}api/b2b_orders`, {
        from,
        to,
        details,
        totalAmount,
        status,
      });
      return response.data;
    } catch (error) {
      throw error.response.data;
    }
  };

  // Function to get all B2B orders
  const getOrders = async () => {
    try {
      const response = await axios.get(`${Base_url}b2cOrder`);
      console.log("data", response.data);
      setOrderData(response.data);
      return response.data;
    } catch (error) {
      throw error.response.data;
    }
  };

  const getB2bUsers = async () => {
    try {
      const response = await axios.get(`${Base_url}b2bUser`);
      console.log("data  =>", response.data);
      setUsers(response.data.results); // Update state with fetched users
      return response.data;
    } catch (error) {
      throw error.response.data;
    }
  };

    const updateAssignTo = async (orderId, userId) => {
    try {
      const response = await axios.put(`${Base_url}b2cOrder/assignOrderToUser`, {
        orderId,
        userId,
      });
      return response.data;
    } catch (error) {
      throw error.response.data;
    }
  };


  // Function to get a B2B order by ID
  const getOrderById = async (id) => {
    try {
      const response = await axios.get(`${Base_url}api/b2b_orders/${id}`);
      return response.data;
    } catch (error) {
      throw error.response.data;
    }
  };

  // Function to update a B2B order
  const updateOrder = async (id, from, to, details, totalAmount, status) => {
    try {
      const response = await axios.put(`${Base_url}api/b2b_orders/${id}`, {
        from,
        to,
        details,
        totalAmount,
        status,
      });
      return response.data;
    } catch (error) {
      throw error.response.data;
    }
  };

  // Function to delete a B2C order
  const deleteOrder = async (id) => {
    try {
      const response = await axios.delete(`${Base_url}b2cOrder/${id}`);
      setupdate((prev) => prev + 1);
      return response.data;
    } catch (error) {
      throw error.response.data;
    }
  };

  const handleDeleteClick = (ID) => {
    setDeleteId(ID);
    setOpen1(true);
  };

  const handleCloseone = () => {
    setOpen1(false);
    setDeleteId(null);
  };

  const handleUpdateOrderClick = (orderId) => {
    navigate(`/b2b_orders/edit/${orderId}`);
  };

  const handleConfirmDelete = async () => {
    if (deleteId) {
      await deleteOrder(deleteId);
    }
    handleCloseone();
  };

  const handelOrderClick = () => {
    navigate("add");
  };

  const handleViewOrderClick = (orderId) => {
    navigate(`/b2b_orders/view/${orderId}`);
  };

  const handleUserChange = (orderId) => async (event) => {
    const userId = event.target.value;
    try {
      await updateAssignTo(orderId, userId);
      setSelectedUsers({
        ...selectedUsers,
        [orderId]: userId,
      });
      console.log(`Order ${orderId} assigned to user ${userId}`);
    } catch (error) {
      console.error("Failed to assign order to user:", error);
    }
  };

  useEffect(() => {
    getOrders();
    getB2bUsers();
  }, [update]);

  // Debug: Log filter state
  useEffect(() => {
    console.log('B2C Orders - Filters:', filters);
    console.log('B2C Orders - Search Input:', searchInput);
    console.log('B2C Orders - Tab Value:', value);
    console.log('B2C Orders - Orders Data Count:', OrdersData.length);
  }, [filters, searchInput, value, OrdersData]);

  const columns = [
    { name: "Order From" },
    { name: "Order To" },
    { name: "Assign To" },
    { name: "Category" },
    { name: "Quantity" },
    { name: "Amount" },
    { name: "Status" },
    { name: "Order Date" },
    { name: "Action" },
  ];

  // Apply filters to the data
  const filteredOrders = applyFilters(OrdersData);

  const rows = filteredOrders.map((el, index) => {
    const orderByFirstName = el.orderBy && typeof el.orderBy === 'object' ? el.orderBy.firstName : '';
    const orderByLastName = el.orderBy && typeof el.orderBy === 'object' ? el.orderBy.lastName : '';
    const orderByName = orderByFirstName || orderByLastName 
      ? `${orderByFirstName} ${orderByLastName}`.trim() 
      : "Default Name";
    
    // totalPrice is already calculated at order level in schema
    const totalAmount = el.totalPrice || 0;
    const formattedAmount = typeof totalAmount === 'number' ? `₹${totalAmount.toLocaleString('en-IN')}` : totalAmount;

    // Get categories and subcategories for display
    const categories = el.items && Array.isArray(el.items) 
      ? [...new Set(el.items.map((item) => item.category).filter(Boolean))] 
      : [];
    const quantities = el.items && Array.isArray(el.items) 
      ? el.items.map((item) => `${item.weight}${item.unit || ''}`).filter(Boolean) 
      : [];

    // Status badge styling
    const getStatusColor = (status) => {
      switch(status) {
        case 'Completed': return { bg: '#d1fae5', text: '#065f46' };
        case 'Pending': return { bg: '#fef3c7', text: '#92400e' };
        case 'New': return { bg: '#dbeafe', text: '#1e40af' };
        case 'Rejected': return { bg: '#fee2e2', text: '#991b1b' };
        case 'Cancelled': return { bg: '#f3f4f6', text: '#374151' };
        default: return { bg: '#f3f4f6', text: '#6b7280' };
      }
    };
    const statusColors = getStatusColor(el.orderStatus);

    return {
      "Order From": (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          <Typography sx={{ fontWeight: 500, color: '#111827', fontSize: '14px' }}>
            {orderByName}
          </Typography>
          {el.orderBy && typeof el.orderBy === 'object' && el.orderBy.phoneNumber && (
            <Typography sx={{ fontSize: '12px', color: '#6b7280' }}>
              {el.orderBy.phoneNumber}
            </Typography>
          )}
        </Box>
      ),
      "Order To": (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          <Typography sx={{ fontWeight: 500, color: '#111827', fontSize: '14px' }}>
            {el.orderTo && el.orderTo.name ? el.orderTo.name : "Unknown"}
          </Typography>
          {el.orderTo && typeof el.orderTo === 'object' && el.orderTo.phoneNumber && (
            <Typography sx={{ fontSize: '12px', color: '#6b7280' }}>
              {el.orderTo.phoneNumber}
            </Typography>
          )}
        </Box>
      ),
      "Assign To": (
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <Select
            value={selectedUsers[el._id] || ""}
            onChange={handleUserChange(el._id)}
            displayEmpty
            sx={{ fontSize: '14px' }}
          >
            <MenuItem value="" disabled>
              <em>Select user</em>
            </MenuItem>
            {Array.isArray(users) && users.map((user) => (
              <MenuItem key={user.id} value={user.id}>
                {user.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      ),
      "Category": (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {categories.length > 0 ? (
            categories.map((cat, idx) => (
              <Typography key={idx} sx={{ fontSize: '13px', color: '#374151' }}>
                {cat}
              </Typography>
            ))
          ) : (
            <Typography sx={{ fontSize: '13px', color: '#9ca3af' }}>N/A</Typography>
          )}
        </Box>
      ),
      "Quantity": (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {quantities.length > 0 ? (
            quantities.map((qty, idx) => (
              <Typography key={idx} sx={{ fontSize: '13px', color: '#374151' }}>
                {qty}
              </Typography>
            ))
          ) : (
            <Typography sx={{ fontSize: '13px', color: '#9ca3af' }}>N/A</Typography>
          )}
        </Box>
      ),
      "Amount": (
        <Typography sx={{ fontWeight: 600, color: '#111827', fontSize: '14px' }}>
          {formattedAmount}
        </Typography>
      ),
      "Status": (
        <Box
          component="span"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            px: 2,
            py: 0.5,
            borderRadius: '12px',
            fontSize: '12px',
            fontWeight: 500,
            backgroundColor: statusColors.bg,
            color: statusColors.text
          }}
        >
          {el.orderStatus || "N/A"}
        </Box>
      ),
      "Order Date": (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          <Typography sx={{ fontSize: '13px', color: '#374151' }}>
            {el.createdAt ? new Date(el.createdAt).toLocaleDateString('en-IN', { 
              year: 'numeric', 
              month: 'short', 
              day: 'numeric' 
            }) : "N/A"}
          </Typography>
          {el.orderNo && (
            <Typography sx={{ fontSize: '11px', color: '#9ca3af', fontFamily: 'monospace' }}>
              {el.orderNo}
            </Typography>
          )}
        </Box>
      ),
      "Action": (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Button
            size="small"
            onClick={() => handleViewOrderClick(el._id)}
            sx={{ minWidth: 'auto', padding: '4px' }}
            title="View Order"
          >
            <RemoveRedEyeIcon sx={{ fontSize: '20px', color: '#3b82f6' }} />
          </Button>
          <Button
            size="small"
            onClick={() => handleUpdateOrderClick(el._id)}
            sx={{ minWidth: 'auto', padding: '4px' }}
            title="Update Order"
          >
            <BorderColorIcon sx={{ fontSize: '20px', color: '#f59e0b' }} />
          </Button>
          <Button
            size="small"
            onClick={() => handleDeleteClick(el._id)}
            sx={{ minWidth: 'auto', padding: '4px' }}
            title="Delete Order"
          >
            <DeleteIcon sx={{ fontSize: '20px', color: '#ef4444' }} />
          </Button>
        </Box>
      ),
    };
  });

  return (
    <Box>
      <Card sx={{ minHeight: "100vh" }}>
        <CardContent>
          <Box>
            <Box
              sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                justifyContent: "space-between",
                alignItems: { xs: "flex-start", sm: "center" },
                gap: { xs: 2, sm: 0 }
              }}
            >
              <Box>
                <Typography
                  sx={{
                    fontSize: { xs: "28px", sm: "32px", md: "40px" },
                    fontWeight: 600,
                    fontFamily: "sans-serif",
                  }}
                >
                  Orders
                </Typography>
              </Box>

              <Box sx={{ width: { xs: "100%", sm: "auto" } }}>
                <Button
                  variant="contained"
                  sx={{ 
                    marginLeft: { xs: 0, sm: "20px" },
                    background: "#FF8604",
                    width: { xs: "100%", sm: "auto" }
                  }}
                  startIcon={<AddIcon />}
                  onClick={handelOrderClick}
                >
                  Add Order
                </Button>
              </Box>
            </Box>

            <Box
              sx={{
                borderBottom: 1,
                borderColor: "divider",
                marginTop: "20px",
              }}
            >
              <ThemeProvider theme={orangeTheme}>
                <Tabs
                  value={value}
                  onChange={handleChangetabs}
                  aria-label="basic tabs example"
                  textColor="primary"
                  indicatorColor="primary"
                >
                  <Tab
                    label="INCOMING ORDERS"
                    {...a11yProps(0)}
                    style={{
                      fontSize: "16px",
                      fontWeight: 600,
                      color: `${value === 0 ? "#EE731B" : "#555555"}`,
                      marginRight: "10px",
                      borderRadius: "10px",
                      marginBottom: "10px",
                    }}
                  />
                  <Tab
                    label="ASSIGNED"
                    {...a11yProps(1)}
                    style={{
                      fontSize: "16px",
                      fontWeight: 600,
                      color: `${value === 1 ? "#EE731B" : "#555555"}`,
                      marginRight: "10px",
                      borderRadius: "10px",
                      marginBottom: "10px",
                    }}
                  />
                </Tabs>
              </ThemeProvider>
            </Box>

            {/* Filters Section - Always Visible */}
            <Box
              sx={{
                display: "flex",
                marginTop: "20px",
                justifyContent: { xs: "center", sm: "left" },
                alignItems: "center",
                flexWrap: "wrap",
                gap: 1,
                width: "100%",
                minHeight: "60px", // Ensure filters section has minimum height
              }}
            >
              <TextField
                label="Search"
                id="outlined-start-adornment"
                size="small"
                sx={{ m: { xs: 0.5, sm: 1 }, width: { xs: "100%", sm: "250px" } }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by order no, name, category, location..."
              />

              {/* Status Filter */}
              <FormControl size="small" sx={{ m: { xs: 0.5, sm: 1 }, minWidth: { xs: '100%', sm: 150 }, width: { xs: '100%', sm: 'auto' } }}>
                <InputLabel id="status-label">Status</InputLabel>
                <Select
                  labelId="status-label"
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  label="Status"
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="New">New</MenuItem>
                  <MenuItem value="Pending">Pending</MenuItem>
                  <MenuItem value="Rejected">Rejected</MenuItem>
                  <MenuItem value="Completed">Completed</MenuItem>
                  <MenuItem value="Cancelled">Cancelled</MenuItem>
                </Select>
              </FormControl>

              {/* Category Filter */}
              <FormControl size="small" sx={{ m: { xs: 0.5, sm: 1 }, minWidth: { xs: '100%', sm: 150 }, width: { xs: '100%', sm: 'auto' } }}>
                <InputLabel id="category-label">Category</InputLabel>
                <Select
                  labelId="category-label"
                  value={filters.category}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                  label="Category"
                >
                  <MenuItem value="all">All Categories</MenuItem>
                  {getAllCategories().map((category) => (
                    <MenuItem key={category} value={category}>
                      {category}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* SubCategory Filter */}
              <FormControl size="small" sx={{ m: { xs: 0.5, sm: 1 }, minWidth: { xs: '100%', sm: 150 }, width: { xs: '100%', sm: 'auto' } }}>
                <InputLabel id="subcategory-label">SubCategory</InputLabel>
                <Select
                  labelId="subcategory-label"
                  value={filters.subCategory}
                  onChange={(e) => handleFilterChange('subCategory', e.target.value)}
                  label="SubCategory"
                >
                  <MenuItem value="all">All SubCategories</MenuItem>
                  {getAllSubCategories().map((subCategory) => (
                    <MenuItem key={subCategory} value={subCategory}>
                      {subCategory}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Sort Filter */}
              <FormControl size="small" sx={{ m: { xs: 0.5, sm: 1 }, minWidth: { xs: '100%', sm: 150 }, width: { xs: '100%', sm: 'auto' } }}>
                <InputLabel id="sortby-label">Sort By</InputLabel>
                <Select
                  labelId="sortby-label"
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  label="Sort By"
                >
                  <MenuItem value="date-desc">Newest First</MenuItem>
                  <MenuItem value="date-asc">Oldest First</MenuItem>
                  <MenuItem value="amount-desc">Amount (High to Low)</MenuItem>
                  <MenuItem value="amount-asc">Amount (Low to High)</MenuItem>
                  <MenuItem value="orderNo-asc">Order No (A-Z)</MenuItem>
                  <MenuItem value="orderNo-desc">Order No (Z-A)</MenuItem>
                </Select>
              </FormControl>

              {/* Reset Filter Button */}
              <Button
                variant="outlined"
                size="small"
                onClick={handleResetFilter}
                sx={{ 
                  m: { xs: 0.5, sm: 1 }, 
                  height: "40px",
                  width: { xs: '100%', sm: 'auto' }
                }}
              >
                Reset Filters
              </Button>
            </Box>
          </Box>

          <Box sx={{ 
            width: "100%", 
            marginTop: "20px",
            overflowX: "auto"
          }}>
            <CustomTabPanel value={value} index={0}>
              <GenralTabel rows={rows} column={columns} itemName="orders" />
            </CustomTabPanel>

            <CustomTabPanel value={value} index={1}>
              <GenralTabel rows={rows} column={columns} itemName="orders" />
            </CustomTabPanel>
          </Box>
        </CardContent>
      </Card>
      <Dialog
        open={open1}
        onClose={handleCloseone}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">{"Are you sure?"}</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Do you really want to delete this order?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseone}>Cancel</Button>
          <Button onClick={handleConfirmDelete} autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default B2COrders;