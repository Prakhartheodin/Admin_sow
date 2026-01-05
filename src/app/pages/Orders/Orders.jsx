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
import FilterListIcon from "@mui/icons-material/FilterList";
import { InfoCard } from "../../../Components/InfoCard";
import Grid from "@mui/material/Grid";
import { OrdersCard } from "../../../Components/OrdersCard";
import Modal from "@mui/material/Modal";
import CloseIcon from "@mui/icons-material/Close";
import { useNavigate } from "react-router-dom";
import { Base_url } from "../../Config/BaseUrl";
import axios from "axios";
import { GenralTabel } from "../../TabelComponents/GenralTable";
import BorderColorIcon from "@mui/icons-material/BorderColor";
import DeleteIcon from "@mui/icons-material/Delete";
import RemoveRedEyeIcon from "@mui/icons-material/RemoveRedEye";    

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: "40%",
  height: "80%",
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
export const Orders = () => {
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
  const [orders, setOrders] = useState([]);
  const [open, setOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [update, setupdate] = useState(0);
  const [open1, setOpen1] = useState(false);
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);
  
  // Filter states
  const [filters, setFilters] = useState({
    status: 'all', // 'all', 'New', 'Pending', 'Rejected', 'Completed', 'Cancelled'
    category: 'all', // 'all' or specific category name
    subCategory: 'all', // 'all' or specific subCategory name
    sortBy: 'date-desc', // 'date-desc', 'date-asc', 'amount-desc', 'amount-asc', 'orderNo-asc', 'orderNo-desc'
  });

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };
  const handleChangetabs = (event, newValue) => {
    setValue(newValue);
    // Reset filters when switching tabs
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
    orders.forEach((order) => {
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
    orders.forEach((order) => {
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
      // Assigned tab - show orders that are assigned to a B2B user (orderTo exists)
      filtered = filtered.filter((order) => {
        return order.orderTo;
      });
    } else {
      // Incoming Orders tab - show orders that are NOT assigned yet (orderTo is null/undefined)
      filtered = filtered.filter((order) => {
        return !order.orderTo;
      });
    }

    // Search filter
    if (searchInput.trim()) {
      const searchLower = searchInput.toLowerCase().trim();
      filtered = filtered.filter((order) => {
        const orderNo = order.orderNo ? String(order.orderNo).toLowerCase() : '';
        let orderByName = '';
        if (order.orderBy) {
          if (typeof order.orderBy === 'object') {
            const firstName = order.orderBy.firstName || '';
            const lastName = order.orderBy.lastName || '';
            orderByName = `${firstName} ${lastName}`.trim().toLowerCase();
          }
        }
        let orderToName = '';
        if (order.orderTo) {
          if (typeof order.orderTo === 'object' && order.orderTo.name) {
            orderToName = String(order.orderTo.name).toLowerCase();
          }
        }
        const categories = order.items && Array.isArray(order.items)
          ? order.items.map(item => (item.category || '').toLowerCase()).join(' ')
          : '';
        const subCategories = order.items && Array.isArray(order.items)
          ? order.items.map(item => (item.subCategory || '').toLowerCase()).join(' ')
          : '';
        const totalPrice = order.items && Array.isArray(order.items)
          ? order.items.reduce((sum, item) => sum + (item.totalPrice || 0), 0)
          : 0;
        const location = order.location && typeof order.location === 'object' && order.location.googleAddress
          ? order.location.googleAddress.toLowerCase()
          : '';
        
        return (
          orderNo.includes(searchLower) ||
          orderByName.includes(searchLower) ||
          orderToName.includes(searchLower) ||
          categories.includes(searchLower) ||
          subCategories.includes(searchLower) ||
          String(totalPrice).includes(searchLower) ||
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
          const amountB = b.items && Array.isArray(b.items)
            ? b.items.reduce((sum, item) => sum + (item.totalPrice || 0), 0)
            : 0;
          const amountA = a.items && Array.isArray(a.items)
            ? a.items.reduce((sum, item) => sum + (item.totalPrice || 0), 0)
            : 0;
          return amountB - amountA;
        case 'amount-asc':
          const amountB2 = b.items && Array.isArray(b.items)
            ? b.items.reduce((sum, item) => sum + (item.totalPrice || 0), 0)
            : 0;
          const amountA2 = a.items && Array.isArray(a.items)
            ? a.items.reduce((sum, item) => sum + (item.totalPrice || 0), 0)
            : 0;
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
  const fetchOrders = async () => {
    try {
      const response = await axios.get(`${Base_url}b2cOrder`); // Adjust the endpoint accordingly
      console.log("Orders data =>", response.data);
      setOrders(response.data);
    } catch (error) {
      console.error("Error fetching orders:", error);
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

  // Function to delete a B2B order
  const deleteOrder = async (id) => {
    try {
      const response = await axios.delete(`${Base_url}b2cOrder/${id}`);
      setupdate((prev) => prev + 1);
      return response.data;
    } catch (error) {
      console.error("Error deleting order:", error);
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

  const handleViewClick = (ID) => {
    navigate(`/orders/view/${ID}`);
  };
  
  const handleConfirmDelete = async () => {
    if (deleteId) {
      await deleteOrder(deleteId);
    }
    handleCloseone();
  };

  const handelAddorder = () => {
    navigate("add");
  };

  const handleUpdateOrder = (orderId) => {
    navigate(`edit/${orderId}`);
  };

  useEffect(() => {
    fetchOrders();
  }, [update]);

  const columns = [
    { name: 'Order No' },
    { name: 'Order From' },
    { name: 'Order To' },
    { name: 'Category' },
    { name: 'Total Amount' },
    { name: 'Status' },
    { name: 'Order Date' },
    { name: 'Location' },
    { name: 'View' },
    { name: 'Update' },
    { name: 'Delete' },
  ];

  // Apply filters to the data
  const filteredOrders = applyFilters(orders);

  const rows = filteredOrders.map((order) => {
    // Calculate total amount from items
    const totalAmount = order.items && Array.isArray(order.items)
      ? order.items.reduce((sum, item) => sum + (item.totalPrice || 0), 0)
      : 0;
    
    // Get categories from items
    const categories = order.items && Array.isArray(order.items)
      ? order.items.map(item => item.category).filter(Boolean).join(', ')
      : 'N/A';
    
    // Get order from name
    const orderFrom = order.orderBy && typeof order.orderBy === 'object'
      ? `${order.orderBy.firstName || ''} ${order.orderBy.lastName || ''}`.trim() || 'N/A'
      : 'N/A';
    
    // Get order to name
    const orderTo = order.orderTo && typeof order.orderTo === 'object' && order.orderTo.name
      ? order.orderTo.name
      : 'N/A';
    
    // Get location
    const location = order.location && typeof order.location === 'object' && order.location.googleAddress
      ? order.location.googleAddress
      : 'N/A';

    return {
      'Order No': order.orderNo || 'N/A',
      'Order From': orderFrom,
      'Order To': orderTo,
      'Category': categories,
      'Total Amount': totalAmount,
      'Status': order.orderStatus === 'Pending' ? (
        <Button color='warning' variant="contained" size="small">Pending</Button>
      ) : order.orderStatus === 'Completed' ? (
        <Button color='success' variant="contained" size="small">Completed</Button>
      ) : order.orderStatus === 'Rejected' ? (
        <Button color='error' variant="contained" size="small">Rejected</Button>
      ) : order.orderStatus === 'Cancelled' ? (
        <Button color='error' variant="contained" size="small">Cancelled</Button>
      ) : (
        <Button color='info' variant="contained" size="small">New</Button>
      ),
      'Order Date': order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A',
      'Location': location,
      'View': <RemoveRedEyeIcon style={{ cursor: 'pointer' }} onClick={() => handleViewClick(order._id)} />,
      'Update': <BorderColorIcon style={{ cursor: 'pointer' }} onClick={() => handleUpdateOrder(order._id)} />,
      'Delete': <DeleteIcon style={{ cursor: 'pointer' }} onClick={() => handleDeleteClick(order._id)}/>,
    };
  });

  return (
    <Box>
      <Card sx={{ minHeight: "100vh" }}>
        <CardContent>
          <Box>
            <Box
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Box>
                <Typography
                  style={{
                    fontSize: "40px",
                    fontWeight: 600,
                    fontFamily: "sans-serif",
                  }}
                >
                  Orders
                </Typography>
              </Box>

              <Box>
                <Button
                  variant="contained"
                  style={{ marginLeft: "20px", background: "#FF8604" }}
                  startIcon={<AddIcon />}
                  onClick={handelAddorder}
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
                justifyContent: "left",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 1,
                width: "100%",
                minHeight: "60px",
              }}
            >
              <TextField
                label="Search"
                id="outlined-start-adornment"
                size="small"
                sx={{ m: 1, width: "250px" }}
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
              <FormControl size="small" sx={{ m: 1, minWidth: 150 }}>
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
              <FormControl size="small" sx={{ m: 1, minWidth: 150 }}>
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
              <FormControl size="small" sx={{ m: 1, minWidth: 150 }}>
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
              <FormControl size="small" sx={{ m: 1, minWidth: 150 }}>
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
                sx={{ m: 1, height: "40px" }}
              >
                Reset Filters
              </Button>
            </Box>
          </Box>

          <Box
            sx={{
              width: "100%",
              marginTop: "20px",
              height: "70vh",
              overflow: "auto",
            }}
          >
            <CustomTabPanel value={value} index={0}>
              <GenralTabel rows={rows} column={columns} itemName="orders" />
            </CustomTabPanel>

            <CustomTabPanel value={value} index={1}>
              <GenralTabel rows={rows} column={columns} itemName="orders" />
            </CustomTabPanel>
          </Box>
        </CardContent>
      </Card>

      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={style}>
          <Box
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginTop: "20px",
            }}
          >
            <TextField
              label="Search"
              id="outlined-start-adornment"
              size="small"
              sx={{ width: "250px" }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />

            <CloseIcon
              onClick={handleClose}
              sx={{ marginTop: "-20px", fontSize: "23px" }}
            />
          </Box>

          <Box sx={{ marginTop: "20px" }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={{ ...thTdStyle }}>Name</th>
                  <th style={thTdStyle}>Contect no</th>
                  <th style={thTdStyle}>Action</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={thTdStyle}>Ankit dixit</td>
                  <td style={thTdStyle}>9251466357</td>
                  <td style={thTdStyle}>
                    <Button
                      variant="outlined"
                      sx={{ color: "black", borderColor: "black" }}
                    >
                      Assign Order
                    </Button>
                  </td>
                </tr>

                <tr>
                  <td style={thTdStyle}>Ankit dixit</td>
                  <td style={thTdStyle}>9251466357</td>
                  <td style={thTdStyle}>
                    <Button
                      variant="outlined"
                      sx={{ color: "black", borderColor: "black" }}
                    >
                      Assign Order
                    </Button>
                  </td>
                </tr>

                <tr>
                  <td style={thTdStyle}>Ankit dixit</td>
                  <td style={thTdStyle}>9251466357</td>
                  <td style={thTdStyle}>
                    <Button
                      variant="outlined"
                      sx={{ color: "black", borderColor: "black" }}
                    >
                      Assign Order
                    </Button>
                  </td>
                </tr>
              </tbody>
            </table>
          </Box>
        </Box>
      </Modal>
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
