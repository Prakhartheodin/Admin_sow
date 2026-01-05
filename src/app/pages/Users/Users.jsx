import { Box, Button, Card, CardContent, Tab,InputAdornment, Tabs, Typography, TextField, Switch,Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle, FormControl, Select, MenuItem, InputLabel } from '@mui/material'
import React, { useEffect, useState } from 'react'
import AddIcon from '@mui/icons-material/Add';
import PropTypes from 'prop-types';
import { createTheme } from "@mui/material/styles";
import { ThemeProvider } from '@mui/material/styles';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import { InfoCard } from '../../../Components/InfoCard';
import Grid from "@mui/material/Grid";
import { OrdersCard } from '../../../Components/OrdersCard';
import { UserCard } from '../../../Components/UserCard';
import { useNavigate } from 'react-router-dom';
import { Base_url } from '../../Config/BaseUrl';
import Modal from '@mui/material/Modal';
import axios from 'axios';
import CloseIcon from '@mui/icons-material/Close';
import { GenralTabel } from '../../TabelComponents/GenralTable';
import BorderColorIcon from '@mui/icons-material/BorderColor';
import DeleteIcon from '@mui/icons-material/Delete';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  minWidth:"500px",
  bgcolor: 'background.paper',
  borderRadius:"10px",
  boxShadow: 24,
  p: 2,
};

const orangeTheme = createTheme({
  palette: {
    primary: {
      main: '#EE731B', // Set the main color to your desired shade of orange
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
    'aria-controls': `simple-tabpanel-${index}`,
  };
}
export const Users = () => {

  const [value, setValue] = useState(0);
  const [searchInput, setSearchInput] = useState('');
  const [AllUsersData,setUsersData] = useState([])
  const [update,setupdate] = useState(0);
  const [open, setOpen] = useState(false);
  const [OrdersData,setOrderData] = useState([]);
  
  // Filter states
  const [filters, setFilters] = useState({
    profileType: 'all', // 'all', 'household', 'office', 'shopkeeper'
    status: 'all', // 'all', 'active', 'inactive'
    kycStatus: 'all', // 'all', 'verified', 'notVerified'
    sortBy: 'name-asc', // 'name-asc', 'name-desc', 'date-asc', 'date-desc'
  });
  
  const [deleteId, setDeleteId] = useState(null);
  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setSelectedUserData(null)
  }
  const [SelectedUserData,setSelectedUserData] = useState(null);
const navigate = useNavigate()
  const handleChange = (event, newValue) => {
    setValue(newValue);
  };
  const handleChangetabs = (event, newValue) => {
    setValue(newValue);
  };

  // Filter function
  const applyFilters = (data) => {
    if (!data || !data.results || data.results.length === 0) return [];

    let filtered = [...data.results];

    // Search filter (name, email, phoneNumber, referralCode)
    if (searchInput.trim()) {
      const searchLower = searchInput.toLowerCase().trim();
      filtered = filtered.filter((user) => {
        const firstName = (user.firstName || '').toLowerCase();
        const lastName = (user.lastName || '').toLowerCase();
        const fullName = `${firstName} ${lastName}`.trim();
        const email = (user.email || '').toLowerCase();
        const phone = (user.phoneNumber || '').toLowerCase();
        const referralCode = (user.referralCode || '').toLowerCase();
        return (
          fullName.includes(searchLower) ||
          firstName.includes(searchLower) ||
          lastName.includes(searchLower) ||
          email.includes(searchLower) ||
          phone.includes(searchLower) ||
          referralCode.includes(searchLower)
        );
      });
    }

    // Profile Type filter
    if (filters.profileType !== 'all') {
      filtered = filtered.filter((user) => {
        return user.profileType === filters.profileType;
      });
    }

    // Status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter((user) => {
        return user.status === filters.status;
      });
    }

    // KYC Status filter
    if (filters.kycStatus !== 'all') {
      filtered = filtered.filter((user) => {
        if (filters.kycStatus === 'verified') {
          return user.isKYCVerified === true;
        } else if (filters.kycStatus === 'notVerified') {
          return user.isKYCVerified === false || !user.isKYCVerified;
        }
        return true;
      });
    }

    // Sort
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'name-asc':
          const nameA = `${a.firstName || ''} ${a.lastName || ''}`.trim().toLowerCase();
          const nameB = `${b.firstName || ''} ${b.lastName || ''}`.trim().toLowerCase();
          return nameA.localeCompare(nameB);
        case 'name-desc':
          const nameA2 = `${a.firstName || ''} ${a.lastName || ''}`.trim().toLowerCase();
          const nameB2 = `${b.firstName || ''} ${b.lastName || ''}`.trim().toLowerCase();
          return nameB2.localeCompare(nameA2);
        case 'date-asc':
          return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
        case 'date-desc':
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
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
    setSearchInput('');
    setFilters({
      profileType: 'all',
      status: 'all',
      kycStatus: 'all',
      sortBy: 'name-asc',
    });
  };

  const handelAddUsers = () =>{
    navigate("users_add")
  }

  const fetchUser = async () => {
    try {
      const response = await axios.get(`${Base_url}b2cUser?limit=1000`);

      if (response.status === 200) {
        const fetchedUsers = response.data;
        // setCategories(fetchedCategories);

        console.log("Fetch users == >",fetchedUsers)
        
        setUsersData(fetchedUsers)

      } else {
        console.error('Error fetching users:', response.statusText);
      }
    } catch (error) {
      console.error('Error:', error.message);
    }
  };

  const deleteUser = async(ID) => {
    try{
      const res = await axios.delete(`${Base_url}b2cUser/${ID}`);
      console.log(res)
      setupdate((prev)=>prev+1)
    }
    catch(err){
      console.log("Error",err)
    }
  }

  const handleDeleteClick = (ID) => {
    setDeleteId(ID);
    setOpen(true);
  };

  const handleCloseone = () => {
    setOpen(false);
    setDeleteId(null);
  };

  const handleConfirmDelete = async () => {
    if (deleteId) {
      await deleteUser(deleteId);
    }
    handleCloseone();
  };

  const handelViewUserClick = (userId)=>{
    navigate(`/users/view/${userId}`);
    
  }

  const columns = [
    { name: 'Name' },
    { name: 'Phone Number' },
    { name: 'Email' },
    { name: 'Profile Type' },
    { name: 'KYC Status' },
    { name: 'Status' },
    { name: 'Referral Code' },
    { name: "View" },
    { name: "Update" },
    { name: "Delete" },
  ];

  // Apply filters to the data
  const filteredUsers = applyFilters(AllUsersData);

  const rows = filteredUsers.map((el) => {
    return {
      Name: `${el.firstName} ${el.lastName}`,
      'Phone Number': el.phoneNumber,
      Email: el.email,
      'Profile Type': el.profileType || 'N/A',
      'KYC Status': el.isKYCVerified ? 
        <Button color='success' variant="contained" size="small">Verified</Button> : 
        <Button color='error' variant="contained" size="small">Not Verified</Button>,
      Status: el.status === 'active' ? 
        <Button color='success' variant="contained" size="small">Active</Button> : 
        <Button color='error' variant="contained" size="small">Inactive</Button>,
      'Referral Code': el.referralCode || 'N/A',
      View: <RemoveRedEyeIcon style={{ cursor: 'pointer' }} onClick={() => handelViewUserClick(el.id)} />,
      Update: <BorderColorIcon style={{ cursor: 'pointer' }} onClick={() => navigate(`/users/edit/${el.id}`)} />,
      Delete: <DeleteIcon style={{ cursor: 'pointer' }} onClick={() => handleDeleteClick(el.id)} />,
    }
  });

  useEffect(()=>{
    fetchUser()
  },[update])

  return (
    <Box >

       <Card sx={{minHeight:"100vh"}}>
        <CardContent>

          <Box >
          <Box sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            gap: { xs: 2, sm: 0 }
          }}>
            <Box>
            <Typography sx={{
              fontSize: { xs: "28px", sm: "32px", md: "40px" },
              fontWeight: 600,
              fontFamily: "sans-serif"
            }}>
             Users
            </Typography>
            </Box>
           

            <Box sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              gap: { xs: 1, sm: 0 },
              width: { xs: "100%", sm: "auto" }
            }}>
              <Button 
                variant="contained" 
                sx={{
                  backgroundColor: "black",
                  width: { xs: "100%", sm: "auto" },
                  marginLeft: { xs: 0, sm: 0 }
                }}
              >
                Departments
              </Button>
              <Button 
                variant="contained" 
                sx={{
                  marginLeft: { xs: 0, sm: "20px" },
                  background: "#FF8604",
                  width: { xs: "100%", sm: "auto" },
                  marginTop: { xs: 1, sm: 0 }
                }} 
                startIcon={<AddIcon />} 
                onClick={handelAddUsers}
              >
                Add User
              </Button>
            </Box>
          </Box>
             

      <Box sx={{
        display: "flex",
        marginTop: "20px",
        justifyContent: { xs: "center", sm: "left" },
        alignItems: "center",
        flexWrap: "wrap",
        gap: 1
      }}>
            <TextField
          label="Search"
          id="outlined-start-adornment"
          size='small'
          sx={{ m: { xs: 0.5, sm: 1 }, width: { xs: '100%', sm: '250px' } }}
          InputProps={{
            startAdornment: <InputAdornment position="start"><SearchIcon/></InputAdornment>,
          }}
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search by name, email, phone..."
        />

        {/* Profile Type Filter */}
        <FormControl size="small" sx={{ m: { xs: 0.5, sm: 1 }, minWidth: { xs: '100%', sm: 150 }, width: { xs: '100%', sm: 'auto' } }}>
          <InputLabel>Profile Type</InputLabel>
          <Select
            value={filters.profileType}
            onChange={(e) => handleFilterChange('profileType', e.target.value)}
            label="Profile Type"
          >
            <MenuItem value="all">All Types</MenuItem>
            <MenuItem value="household">Household</MenuItem>
            <MenuItem value="office">Office</MenuItem>
            <MenuItem value="shopkeeper">Shopkeeper</MenuItem>
          </Select>
        </FormControl>

        {/* Status Filter */}
        <FormControl size="small" sx={{ m: { xs: 0.5, sm: 1 }, minWidth: { xs: '100%', sm: 150 }, width: { xs: '100%', sm: 'auto' } }}>
          <InputLabel>Status</InputLabel>
          <Select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            label="Status"
          >
            <MenuItem value="all">All Status</MenuItem>
            <MenuItem value="active">Active</MenuItem>
            <MenuItem value="inactive">Inactive</MenuItem>
          </Select>
        </FormControl>

        {/* KYC Status Filter */}
        <FormControl size="small" sx={{ m: { xs: 0.5, sm: 1 }, minWidth: { xs: '100%', sm: 150 }, width: { xs: '100%', sm: 'auto' } }}>
          <InputLabel>KYC Status</InputLabel>
          <Select
            value={filters.kycStatus}
            onChange={(e) => handleFilterChange('kycStatus', e.target.value)}
            label="KYC Status"
          >
            <MenuItem value="all">All KYC Status</MenuItem>
            <MenuItem value="verified">Verified</MenuItem>
            <MenuItem value="notVerified">Not Verified</MenuItem>
          </Select>
        </FormControl>

        {/* Sort Filter */}
        <FormControl size="small" sx={{ m: { xs: 0.5, sm: 1 }, minWidth: { xs: '100%', sm: 150 }, width: { xs: '100%', sm: 'auto' } }}>
          <InputLabel>Sort By</InputLabel>
          <Select
            value={filters.sortBy}
            onChange={(e) => handleFilterChange('sortBy', e.target.value)}
            label="Sort By"
          >
            <MenuItem value="name-asc">Name (A-Z)</MenuItem>
            <MenuItem value="name-desc">Name (Z-A)</MenuItem>
            <MenuItem value="date-desc">Newest First</MenuItem>
            <MenuItem value="date-asc">Oldest First</MenuItem>
          </Select>
        </FormControl>

        {/* Reset Filter Button */}
        <Button 
          variant="outlined" 
          size="small"
          onClick={handleResetFilter}
          sx={{ 
            m: { xs: 0.5, sm: 1 }, 
            height: '40px',
            width: { xs: '100%', sm: 'auto' }
          }}
        >
          Reset Filters
        </Button>
            </Box>
          </Box>
         
         <Box sx={{
           marginTop: { xs: "20px", sm: "50px" },
           width: "100%",
           overflowX: "auto"
         }}>
          <GenralTabel rows={rows} column={columns} />
         </Box>
          
    
        </CardContent>
       </Card>
       <Dialog
          open={open}
          onClose={handleCloseone}
          aria-labelledby="alert-dialog-title"
          aria-describedby="alert-dialog-description"
        >
          <DialogTitle id="alert-dialog-title">{"Confirm Delete"}</DialogTitle>
          <DialogContent>
            <DialogContentText id="alert-dialog-description">
              Are you sure you want to delete this user?
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseone} color="primary">
              Cancel
            </Button>
            <Button onClick={handleConfirmDelete} color="primary" autoFocus>
              Delete
            </Button>
          </DialogActions>
        </Dialog>
       
   </Box>
  )
}

