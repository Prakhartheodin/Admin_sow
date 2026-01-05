import {
  Box, Button, Card, CardContent, Typography,
  Modal, TextField, MenuItem ,InputLabel,Select,FormControl,Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Checkbox, ListItemText,
  InputAdornment,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import BorderColor from '@mui/icons-material/BorderColor';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import axios from 'axios';
import { Base_url } from '../../Config/BaseUrl';
import { GenralTabel } from '../../TabelComponents/GenralTable';
import { SelectStateModel } from '../../../_metronic/layout/components/Model/SelectStateModel';

export const MandiRates = () => {
  const [Data, setData] = useState([]);
  const [CategoriesData, setCategoriesData] = useState([]);
  const [open, setOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [open2, setOpen2] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [update, setupdate] = useState(0);
  
  const [mandiData, setMandiData] = useState({
    mandiname: '',
    city: '',
    state: '',
    categories: []
  });

  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [apiData, setApiData] = useState([]);
  
  // Filter states
  const [searchInput, setSearchInput] = useState("");
  const [filters, setFilters] = useState({
    state: 'all', // 'all' or specific state name
    city: 'all', // 'all' or specific city name
    category: 'all', // 'all' or specific category name
    sortBy: 'name-asc', // 'name-asc', 'name-desc', 'city-asc', 'city-desc', 'state-asc', 'state-desc', 'date-desc', 'date-asc'
  }); 

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${Base_url}unifiedPinCode`);
        setApiData(response.data.data); 
        const uniqueStates = [...new Set(response.data.data.map(item => item.state_name))];
        setStates(uniqueStates);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, []);

  const getUniqueCitiesByName = (addresses) => {
    const uniqueCities = {};
    addresses.forEach(address => {
      if (!uniqueCities[address.city_name]) {
        uniqueCities[address.city_name] = address.city_name;
      }
    });
    return Object.values(uniqueCities);
  };

  const handleStateChange = (e) => {
    const selectedState = e.target.value;
    setMandiData(prev => ({ ...prev, state: selectedState, city: '' }));

    
    const filteredCities = getUniqueCitiesByName(
      apiData.filter(item => item.state_name === selectedState)
    );
    
    setCities(filteredCities);
  };

  const handleCityChange = (e) => {
    const selectedCity = e.target.value;
    setMandiData(prev => ({ ...prev, city: selectedCity }));
  };

  const handleComplete = () => {
    console.log("Selected State and City:", mandiData);
  };

  
  const handleAddClick = () => {
    setMandiData({
      mandiname: '',
      city: '',
      state: '',
      categories: []
    });
    setIsEditing(false);
    setOpen(true);
  };

 
  const handleEditClick = async (id) => {
    try {
      const mandi = await getMandiById(id);
      setMandiData({
        mandiname: mandi.mandiname,
        city: mandi.city,
        state: mandi.state,
        categories: mandi.categories || []
      });
      const filteredCities = getUniqueCitiesByName(
        apiData.filter(item => item.state_name === mandi.state)
      );
      
      setCities(filteredCities);
      setEditingId(id);
      setIsEditing(true);
      setOpen(true);
    } catch (error) {
      console.error(`Failed to load Mandi with ID ${id} for editing:`, error);
    }
  };


  const handleClose = () => {
    setOpen(false);
  };

  
  const getCategories = async () => {
    try {
      const response = await axios.get(`${Base_url}categories`);
      setCategoriesData(response.data);
      console.log("Categories all", response.data);
      return response.data;
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  };

  
  const getMandi = async () => {
    try {
      const response = await axios.get(`${Base_url}mandi`);
      setData(response.data);
      console.log("Mandis all", response.data);
      return response.data;
    } catch (error) {
      console.error("Failed to fetch mandis:", error);
    }
  };

  
  const handleChange = (event) => {
    const { name, value } = event.target;
    if (name === 'category') {
      
      setMandiData((prevData) => ({
        ...prevData,
        categories: typeof value === 'string' ? value.split(',') : value,
      }));
    } else {
      setMandiData((prevData) => ({
        ...prevData,
        [name]: value
      }));
    }
  };

  
  const handleSubmit = async () => {
    try {
      console.log('Mandi Data:', mandiData); 
      if (isEditing) {
        await updateMandi(editingId, mandiData);
        console.log(`Mandi with ID ${editingId} updated successfully.`);
      } else {
        await createMandi(mandiData);
        console.log('Mandi created successfully.');
      }
      getMandi(); 
      setOpen(false);
    } catch (error) {
      console.error('Failed to save Mandi:', error);
    }
  };


  const handleDelete = async (id) => {
    try {
      await deleteMandi(id);
      getMandi(); 
    } catch (error) {
      console.error('Failed to delete Mandi:', error);
    }
  };

  
  const deleteMandi = async (id) => {
    try {
      const response = await axios.delete(`${Base_url}mandi/${id}`);
      console.log("Mandi deleted", response.data);
      setupdate((prev) => prev + 1);
      return response.data;
    } catch (error) {
      console.error('Failed to delete Mandi:', error);
    }
  };

  const handleDeleteClick = (id) => {
    setDeleteId(id);
    setOpen2(true);
  };

  const handleConfirmDelete = async () => {
    if (deleteId) {
      await deleteMandi(deleteId);
    }
    handleClose2();
  };

  const handleClose2 = () => {
    setOpen2(false);
    setDeleteId(null);
  };


  const createMandi = async (mandiData) => {
    try {
      const response = await axios.post(`${Base_url}mandi`, mandiData);
      console.log("Mandi created", response.data);
      return response.data;
    } catch (error) {
      console.error('Failed to create Mandi:', error);
      if (error.response) {
        console.error('Response data:', error.response.data);
        console.error('Response status:', error.response.status);
      } else if (error.request) {
        console.error('Request data:', error.request);
      } else {
        console.error('Error message:', error.message);
      }
    }
  };

  const updateMandi = async (id, mandiData) => {
    try {
      const response = await axios.patch(`${Base_url}mandi/${id}`, mandiData);
      console.log("Mandi updated", response.data);
      return response.data;
    } catch (error) {
      console.error(`Failed to update Mandi with ID ${id}:`, error);
    }
  };

  const getMandiById = async (id) => {
    try {
      const response = await axios.get(`${Base_url}mandi/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to retrieve Mandi with ID ${id}:`, error);
      throw error;
    }
  };

  useEffect(() => {
    getCategories();
    getMandi();
  }, [update]);

  // Get unique states from all mandis
  const getAllStates = () => {
    const stateSet = new Set();
    Data.forEach((mandi) => {
      if (mandi.state) {
        stateSet.add(mandi.state);
      }
    });
    return Array.from(stateSet).sort();
  };

  // Get unique cities from all mandis (filtered by selected state if applicable)
  const getAllCities = () => {
    const citySet = new Set();
    Data.forEach((mandi) => {
      if (mandi.city) {
        // If state filter is set, only include cities from that state
        if (filters.state === 'all' || mandi.state === filters.state) {
          citySet.add(mandi.city);
        }
      }
    });
    return Array.from(citySet).sort();
  };

  // Get unique categories from all mandis
  const getAllCategoriesFromMandis = () => {
    const categorySet = new Set();
    Data.forEach((mandi) => {
      if (mandi.categories && Array.isArray(mandi.categories)) {
        mandi.categories.forEach((category) => {
          if (category) {
            categorySet.add(category);
          }
        });
      }
    });
    return Array.from(categorySet).sort();
  };

  // Filter function
  const applyFilters = (data) => {
    if (!data || data.length === 0) return [];

    let filtered = [...data];

    // Search filter
    if (searchInput.trim()) {
      const searchLower = searchInput.toLowerCase().trim();
      filtered = filtered.filter((mandi) => {
        const mandiname = (mandi.mandiname || '').toLowerCase();
        const city = (mandi.city || '').toLowerCase();
        const state = (mandi.state || '').toLowerCase();
        const categories = mandi.categories && Array.isArray(mandi.categories)
          ? mandi.categories.join(' ').toLowerCase()
          : '';
        
        return (
          mandiname.includes(searchLower) ||
          city.includes(searchLower) ||
          state.includes(searchLower) ||
          categories.includes(searchLower)
        );
      });
    }

    // State filter
    if (filters.state !== 'all') {
      filtered = filtered.filter((mandi) => {
        return mandi.state === filters.state;
      });
    }

    // City filter
    if (filters.city !== 'all') {
      filtered = filtered.filter((mandi) => {
        return mandi.city === filters.city;
      });
    }

    // Category filter
    if (filters.category !== 'all') {
      filtered = filtered.filter((mandi) => {
        if (mandi.categories && Array.isArray(mandi.categories)) {
          return mandi.categories.includes(filters.category);
        }
        return false;
      });
    }

    // Sort
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'name-asc':
          return (a.mandiname || '').localeCompare(b.mandiname || '');
        case 'name-desc':
          return (b.mandiname || '').localeCompare(a.mandiname || '');
        case 'city-asc':
          return (a.city || '').localeCompare(b.city || '');
        case 'city-desc':
          return (b.city || '').localeCompare(a.city || '');
        case 'state-asc':
          return (a.state || '').localeCompare(b.state || '');
        case 'state-desc':
          return (b.state || '').localeCompare(a.state || '');
        case 'date-desc':
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        case 'date-asc':
          return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
        default:
          return 0;
      }
    });

    return filtered;
  };

  const handleFilterChange = (filterName, value) => {
    setFilters((prev) => {
      const newFilters = {
        ...prev,
        [filterName]: value,
      };
      // Reset city filter when state changes
      if (filterName === 'state' && value !== prev.state) {
        newFilters.city = 'all';
      }
      return newFilters;
    });
  };

  const handleResetFilter = () => {
    setSearchInput("");
    setFilters({
      state: 'all',
      city: 'all',
      category: 'all',
      sortBy: 'name-asc',
    });
  };

  const style = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 400,
    bgcolor: 'background.paper',
    boxShadow: 24,
    p: 4,
    borderRadius: 2
  };

  const columns = [
    { name: 'Mandi Name' },
    { name: 'Category' },
    { name: 'City' },
    { name: 'State' },
    { name: 'Delete' },
    { name: 'Update' }
  ];

  // Apply filters to the data
  const filteredMandis = applyFilters(Data);

  const rows = filteredMandis.map((el) => {
    return {
      "Mandi Name": el.mandiname || 'N/A',
      Category: el.categories && el.categories.length > 0 ? el.categories.join(', ') : 'N/A',
      City: el.city || 'N/A',
      State: el.state || 'N/A',
      Delete: <DeleteIcon style={{ cursor: 'pointer' }} onClick={() => handleDeleteClick(el._id)} />,
      Update: <BorderColor style={{ cursor: 'pointer' }} onClick={() => handleEditClick(el._id)} />
    };
  });

  

  return (
    <Box>
      <Card sx={{ minHeight: "100vh" }}>
        <CardContent>
          <Box>
            <Box sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
              gap: { xs: 2, sm: 0 }
            }}>
              <Typography sx={{
                fontSize: { xs: "28px", sm: "32px", md: "40px" },
                fontWeight: 600,
                fontFamily: "sans-serif"
              }}>
                Mandi 
              </Typography>
              <Button 
                variant="contained" 
                sx={{ 
                  marginLeft: { xs: 0, sm: "20px" },
                  background: "#FF8604",
                  width: { xs: "100%", sm: "auto" }
                }} 
                startIcon={<AddIcon />} 
                onClick={handleAddClick}
              >
                Add Mandi
              </Button>
            </Box>
          </Box>
          <Box sx={{ borderBottom: 1, borderColor: 'divider', marginTop: "20px" }} />
          
          {/* Filters Section */}
          <Box
            sx={{
              display: "flex",
              marginTop: "20px",
              justifyContent: { xs: "center", sm: "left" },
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
              placeholder="Search by mandi name, city, state, category..."
            />

            {/* State Filter */}
            <FormControl size="small" sx={{ m: { xs: 0.5, sm: 1 }, minWidth: { xs: '100%', sm: 150 }, width: { xs: '100%', sm: 'auto' } }}>
              <InputLabel id="state-filter-label">State</InputLabel>
              <Select
                labelId="state-filter-label"
                value={filters.state}
                onChange={(e) => handleFilterChange('state', e.target.value)}
                label="State"
              >
                <MenuItem value="all">All States</MenuItem>
                {getAllStates().map((state) => (
                  <MenuItem key={state} value={state}>
                    {state}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* City Filter */}
            <FormControl size="small" sx={{ m: { xs: 0.5, sm: 1 }, minWidth: { xs: '100%', sm: 150 }, width: { xs: '100%', sm: 'auto' } }}>
              <InputLabel id="city-filter-label">City</InputLabel>
              <Select
                labelId="city-filter-label"
                value={filters.city}
                onChange={(e) => handleFilterChange('city', e.target.value)}
                label="City"
                disabled={filters.state === 'all'}
              >
                <MenuItem value="all">All Cities</MenuItem>
                {getAllCities().map((city) => (
                  <MenuItem key={city} value={city}>
                    {city}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Category Filter */}
            <FormControl size="small" sx={{ m: { xs: 0.5, sm: 1 }, minWidth: { xs: '100%', sm: 150 }, width: { xs: '100%', sm: 'auto' } }}>
              <InputLabel id="category-filter-label">Category</InputLabel>
              <Select
                labelId="category-filter-label"
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                label="Category"
              >
                <MenuItem value="all">All Categories</MenuItem>
                {getAllCategoriesFromMandis().map((category) => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Sort Filter */}
            <FormControl size="small" sx={{ m: { xs: 0.5, sm: 1 }, minWidth: { xs: '100%', sm: 180 }, width: { xs: '100%', sm: 'auto' } }}>
              <InputLabel id="sortby-filter-label">Sort By</InputLabel>
              <Select
                labelId="sortby-filter-label"
                value={filters.sortBy}
                onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                label="Sort By"
              >
                <MenuItem value="name-asc">Mandi Name (A-Z)</MenuItem>
                <MenuItem value="name-desc">Mandi Name (Z-A)</MenuItem>
                <MenuItem value="city-asc">City (A-Z)</MenuItem>
                <MenuItem value="city-desc">City (Z-A)</MenuItem>
                <MenuItem value="state-asc">State (A-Z)</MenuItem>
                <MenuItem value="state-desc">State (Z-A)</MenuItem>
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
                height: "40px",
                width: { xs: '100%', sm: 'auto' }
              }}
            >
              Reset Filters
            </Button>
          </Box>

          <GenralTabel column={columns} rows={rows} itemName="mandis" />
        </CardContent>
      </Card>

      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box sx={style}>
          <Box style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Typography id="modal-modal-title" variant="h4" component="h2">
              {isEditing ? 'Edit Mandi' : 'Add Mandi'}
            </Typography>
            <CloseIcon onClick={handleClose} style={{ cursor: "pointer" }} />
          </Box>
          <TextField
            fullWidth
            label="Mandi Name"
            name="mandiname"
            value={mandiData.mandiname}
            onChange={handleChange}
            sx={{ marginTop: "30px" }}
          />
      <FormControl fullWidth sx={{ marginTop: "30px" }}>
        <InputLabel>State</InputLabel>
        <Select
          value={mandiData.state}
          onChange={handleStateChange} // Trigger state change
        >
          {states.map((state, index) => (
            <MenuItem key={index} value={state}>{state}</MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl fullWidth sx={{ marginTop: "30px" }} disabled={!mandiData.state}>
        <InputLabel>City</InputLabel>
        <Select
          value={mandiData.city}
          onChange={handleCityChange} // Trigger city change
        >
          {cities.map((city, index) => (
            <MenuItem key={index} value={city}>{city}</MenuItem>
          ))}
        </Select>
      </FormControl>
          
      <TextField
      fullWidth
      select
      label="Category"
      name="categories"
      value={mandiData.categories}
      onChange={handleChange}
      sx={{ marginTop: "30px" }}
      SelectProps={{
        multiple: true,
        renderValue: (selected) => selected.join(', '),
      }}
    >
      {CategoriesData.map((category) => (
        <MenuItem key={category._id} value={category.name}>
          <ListItemText primary={category.name} />
          <Checkbox checked={mandiData.categories.indexOf(category.name) > -1} />
        </MenuItem>
      ))}
    </TextField>
          <Box sx={{ marginTop: "30px", display: "flex", justifyContent: "flex-end" }}>
            <Button variant="contained" color="primary" onClick={handleSubmit}>
              {isEditing ? 'Update' : 'Submit'}
            </Button>
          </Box>
        </Box>
      </Modal>
      <Dialog
          open={open2}
          onClose={handleClose2}
          aria-labelledby="alert-dialog-title"
          aria-describedby="alert-dialog-description"
        >
          <DialogTitle id="alert-dialog-title">{"Confirm Delete"}</DialogTitle>
          <DialogContent>
            <DialogContentText id="alert-dialog-description">
              Are you sure you want to delete this Mandi?
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose2} color="primary">
              Cancel
            </Button>
            <Button onClick={handleConfirmDelete} color="primary" autoFocus>
              Delete
            </Button>
          </DialogActions>
        </Dialog>

     

    
    
    </Box>
  );
};
