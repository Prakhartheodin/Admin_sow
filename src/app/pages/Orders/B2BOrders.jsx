import {
  Box,
  Button,
  Card,
  CardContent,
  Tab,
  InputAdornment,
  Tabs,
  Typography,
  TextField,Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  Select,
  MenuItem,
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
import { useNavigate } from "react-router-dom";
import { Base_url } from "../../Config/BaseUrl";
import axios from "axios";
import { B2BOrdersCard } from "../../../Components/B2BOrderCard";
import { GenralTabel } from "../../TabelComponents/GenralTable";
import BorderColorIcon from "@mui/icons-material/BorderColor";
import DeleteIcon from "@mui/icons-material/Delete";
import RemoveRedEyeIcon from "@mui/icons-material/RemoveRedEye";    
  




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
        <Box sx={{ p: 3 }}>
          <Typography>{children}</Typography>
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
export const B2BOrders = () => {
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
    subCategory: 'all', // 'all' or specific subcategory name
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

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };
  const handleChangetabs = (event, newValue) => {
    setValue(newValue);
  };

  // Get unique categories from all orders
  const getAllCategories = () => {
    const categorySet = new Set();
    OrdersData.forEach((order) => {
      if (order.category) {
        categorySet.add(order.category);
      }
    });
    return Array.from(categorySet).sort();
  };

  // Get unique subcategories from all orders
  const getAllSubCategories = () => {
    const subCategorySet = new Set();
    OrdersData.forEach((order) => {
      if (order.subCategory) {
        subCategorySet.add(order.subCategory);
      }
    });
    return Array.from(subCategorySet).sort();
  };

  // Filter function
  const applyFilters = (data) => {
    if (!data || data.length === 0) return [];

    let filtered = [...data];

    // Search filter (orderNo, orderBy name, orderTo name, category, subCategory, weight, totalPrice)
    if (searchInput.trim()) {
      const searchLower = searchInput.toLowerCase().trim();
      filtered = filtered.filter((order) => {
        // Handle orderNo
        const orderNo = order.orderNo ? String(order.orderNo).toLowerCase() : '';
        
        // Handle orderBy - could be object with name property or just the ID
        let orderByName = '';
        if (order.orderBy) {
          if (typeof order.orderBy === 'object' && order.orderBy.name) {
            orderByName = String(order.orderBy.name).toLowerCase();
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
        
        // Handle category and subCategory
        const category = order.category ? String(order.category).toLowerCase() : '';
        const subCategory = order.subCategory ? String(order.subCategory).toLowerCase() : '';
        
        // Handle weight (quantity)
        const weight = order.weight ? String(order.weight).toLowerCase() : '';
        
        // Handle totalPrice (amount)
        const totalPrice = order.totalPrice ? String(order.totalPrice).toLowerCase() : '';
        
        return (
          orderNo.includes(searchLower) ||
          orderByName.includes(searchLower) ||
          orderToName.includes(searchLower) ||
          category.includes(searchLower) ||
          subCategory.includes(searchLower) ||
          weight.includes(searchLower) ||
          totalPrice.includes(searchLower)
        );
      });
    }

    // Status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter((order) => {
        return order.orderStatus === filters.status;
      });
    }

    // Category filter
    if (filters.category !== 'all') {
      filtered = filtered.filter((order) => {
        return order.category === filters.category;
      });
    }

    // SubCategory filter
    if (filters.subCategory !== 'all') {
      filtered = filtered.filter((order) => {
        return order.subCategory === filters.subCategory;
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
          return (b.totalPrice || 0) - (a.totalPrice || 0);
        case 'amount-asc':
          return (a.totalPrice || 0) - (b.totalPrice || 0);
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
      const response = await axios.get(`${Base_url}b2bOrder`);
      console.log("B2B Orders data:", response.data);
      // Log first order structure for debugging
      if (response.data && response.data.length > 0) {
        console.log("First order structure:", response.data[0]);
        console.log("First order orderBy:", response.data[0].orderBy);
        console.log("First order orderTo:", response.data[0].orderTo);
      }
      setOrderData(response.data);
      return response.data;
    } catch (error) {
      console.error("Error fetching orders:", error);
      throw error.response?.data || error;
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
      const response = await axios.delete(`${Base_url}b2bOrder/${id}`);
      setupdate((prev) => prev + 1);
      return response.data;
    } catch (error) {
      throw error.response.data;
    }
  };

  const handelB2BOrderClick = () => {
    navigate("/orders/b2c-orders");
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

  useEffect(() => {
    getOrders();
  }, [update]);

  

  const columns = [
    { name: 'Order From' },
    { name: 'Order To' },
    { name: 'Category' },
    { name: 'Quantity' },
    { name: 'Amount' },
    { name: 'Status' },
    { name: 'Order Date' },
    { name: 'View' },
    { name: 'Update' },
    { name: 'Delete' },
  ];

  // Apply filters to orders
  const filteredOrdersData = applyFilters(OrdersData);

  const rows = filteredOrdersData.map((el, index) => {
    return {
      'Order From': el.orderBy ? el.orderBy.name : 'Default Name',
      'Order To': el.orderTo && el.orderTo.name ? el.orderTo.name : 'Unknown',
      Category: el.category && el.category ? el.category : 'Unknown',
      Quantity: el.weight && el.weight ? el.weight : 'Unknown',
      Amount: el.totalPrice,
      Status: el.orderStatus,
      'Order Date': new Date(el.createdAt).toLocaleDateString(),
      View: <RemoveRedEyeIcon onClick={() => handleViewOrderClick(el._id)} />,
      Update: <BorderColorIcon onClick={() => handleUpdateOrderClick(el._id)}  />,
      Delete: <DeleteIcon onClick={() => handleDeleteClick(el._id)} />,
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
                  Vendors Orders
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

              {/* <Box>
                <Button
                  variant="contained"
                  style={{ marginLeft: "20px", background: "#FF8604" }}
                  startIcon={<AddIcon />}
                  onClick={handelB2BOrderClick}
                >
                  B2C Order
                </Button>
              </Box> */}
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
                    label="Orders"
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
                    label="Completed"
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

            <Box
              sx={{
                display: "flex",
                marginTop: "20px",
                justifyContent: { xs: "center", sm: "left" },
                alignItems: "center",
                flexWrap: "wrap",
                gap: "10px",
              }}
            >
              {/* Search Input */}
              <TextField
                label="Search (Order No, From, To, Category, Quantity, Amount)"
                id="outlined-start-adornment"
                size="small"
                sx={{ m: { xs: 0.5, sm: 1 }, width: { xs: "100%", sm: "350px" } }}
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

              {/* Status Filter */}
              <FormControl size="small" sx={{ m: 1, minWidth: 150 }}>
                <InputLabel>Status</InputLabel>
                <Select
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  label="Status"
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="New">New</MenuItem>
                  <MenuItem value="Pending">Pending</MenuItem>
                  <MenuItem value="Completed">Completed</MenuItem>
                  <MenuItem value="Rejected">Rejected</MenuItem>
                  <MenuItem value="Cancelled">Cancelled</MenuItem>
                </Select>
              </FormControl>

              {/* Category Filter */}
              <FormControl size="small" sx={{ m: 1, minWidth: 150 }}>
                <InputLabel>Category</InputLabel>
                <Select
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
                <InputLabel>SubCategory</InputLabel>
                <Select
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
              <FormControl size="small" sx={{ m: 1, minWidth: 180 }}>
                <InputLabel>Sort By</InputLabel>
                <Select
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
                onClick={handleResetFilter}
                style={{
                  marginLeft: "10px",
                  height: "40px",
                }}
                startIcon={<FilterListIcon />}
              >
                Reset
              </Button>
            </Box>
          </Box>

          {/* <Box sx={{ borderBottom: 1, borderColor: 'divider',marginTop:"20px" }}>
      <ThemeProvider theme={orangeTheme}>
        <Tabs value={value} onChange={handleChangetabs} aria-label="basic tabs example" textColor="primary"
        indicatorColor="primary"
       
        >
          <Tab label="Orders" {...a11yProps(0)}  style={{fontSize:"16px",fontWeight:600,color:`${value === 0 ? "#EE731B" : "#555555"}`,marginRight:"10px",borderRadius:"10px",marginBottom:"10px"}}/>
          <Tab label="Completed" {...a11yProps(1)} style={{fontSize:"16px",fontWeight:600,color:`${value === 1 ? "#EE731B" : "#555555"}`,marginRight:"10px",borderRadius:"10px",marginBottom:"10px"}} />
         
        </Tabs>
        </ThemeProvider>
      </Box>

      <Box sx={{display:"flex",marginTop:"20px",justifyContent:"left",alignItems:"center"}}>
       
            
            <TextField
          label="Search"
          id="outlined-start-adornment"
          size='small'
          sx={{ m: 1, width: '250px' }}
          InputProps={{
            startAdornment: <InputAdornment position="start"><SearchIcon/></InputAdornment>,
          }}
          value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
        />

<Button variant="contained" style={{marginLeft:"20px",background:"black",height:"33px"}} startIcon={<FilterListIcon />} >A-Z</Button>
            </Box> */}
          

         

          <Box sx={{ width: '100%',marginTop:"20px",height:"70vh",overflow:"auto" }}>
      

      

      <CustomTabPanel value={value} index={0}>
       

         {/* <Grid container spacing={2}>
            {
                OrdersData && OrdersData.map((el,index)=>{
                   return <Grid item xs={12} sm={6} md={6} lg={3} key={index}>
                    <B2BOrdersCard Fun={()=>handleViewOrderClick(el._id)} Data={el}/>
                    </Grid>
                
                    })}
              </Grid> */}
              <GenralTabel rows={rows} column={columns} />
            </CustomTabPanel>

            <CustomTabPanel value={value} index={1}>
              {/* Show only completed orders with filters applied */}
              {(() => {
                // Apply filters but force status to Completed for this tab
                const completedFilters = { ...filters, status: 'Completed' };
                let completedOrders = [...OrdersData];
                
                // Apply search filter
                if (searchInput.trim()) {
                  const searchLower = searchInput.toLowerCase().trim();
                  completedOrders = completedOrders.filter((order) => {
                    // Handle orderNo
                    const orderNo = order.orderNo ? String(order.orderNo).toLowerCase() : '';
                    
                    // Handle orderBy - could be object with name property or just the ID
                    let orderByName = '';
                    if (order.orderBy) {
                      if (typeof order.orderBy === 'object' && order.orderBy.name) {
                        orderByName = String(order.orderBy.name).toLowerCase();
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
                    
                    // Handle category and subCategory
                    const category = order.category ? String(order.category).toLowerCase() : '';
                    const subCategory = order.subCategory ? String(order.subCategory).toLowerCase() : '';
                    
                    // Handle weight (quantity)
                    const weight = order.weight ? String(order.weight).toLowerCase() : '';
                    
                    // Handle totalPrice (amount)
                    const totalPrice = order.totalPrice ? String(order.totalPrice).toLowerCase() : '';
                    
                    return (
                      orderNo.includes(searchLower) ||
                      orderByName.includes(searchLower) ||
                      orderToName.includes(searchLower) ||
                      category.includes(searchLower) ||
                      subCategory.includes(searchLower) ||
                      weight.includes(searchLower) ||
                      totalPrice.includes(searchLower)
                    );
                  });
                }
                
                // Filter by Completed status
                completedOrders = completedOrders.filter((order) => order.orderStatus === 'Completed');
                
                // Category filter
                if (completedFilters.category !== 'all') {
                  completedOrders = completedOrders.filter((order) => order.category === completedFilters.category);
                }
                
                // SubCategory filter
                if (completedFilters.subCategory !== 'all') {
                  completedOrders = completedOrders.filter((order) => order.subCategory === completedFilters.subCategory);
                }
                
                // Sort
                completedOrders.sort((a, b) => {
                  switch (completedFilters.sortBy) {
                    case 'date-desc':
                      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
                    case 'date-asc':
                      return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
                    case 'amount-desc':
                      return (b.totalPrice || 0) - (a.totalPrice || 0);
                    case 'amount-asc':
                      return (a.totalPrice || 0) - (b.totalPrice || 0);
                    case 'orderNo-asc':
                      return (a.orderNo || '').localeCompare(b.orderNo || '');
                    case 'orderNo-desc':
                      return (b.orderNo || '').localeCompare(a.orderNo || '');
                    default:
                      return 0;
                  }
                });
                
                const completedRows = completedOrders.map((el, index) => {
                  return {
                    'Order From': el.orderBy ? el.orderBy.name : 'Default Name',
                    'Order To': el.orderTo && el.orderTo.name ? el.orderTo.name : 'Unknown',
                    Category: el.category && el.category ? el.category : 'Unknown',
                    Quantity: el.weight && el.weight ? el.weight : 'Unknown',
                    Amount: el.totalPrice,
                    Status: el.orderStatus,
                    'Order Date': new Date(el.createdAt).toLocaleDateString(),
                    View: <RemoveRedEyeIcon onClick={() => handleViewOrderClick(el._id)} />,
                    Update: <BorderColorIcon onClick={() => handleUpdateOrderClick(el._id)}  />,
                    Delete: <DeleteIcon onClick={() => handleDeleteClick(el._id)} />,
                  };
                });
                return completedRows.length > 0 ? (
                  <GenralTabel rows={completedRows} column={columns} />
                ) : (
                  <Box sx={{ textAlign: 'center', padding: '40px' }}>
                    <Typography variant="h6" color="textSecondary">
                      No completed orders found
                    </Typography>
                  </Box>
                );
              })()}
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


export default B2BOrders;
