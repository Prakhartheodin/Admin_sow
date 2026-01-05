import { Box, Button, Card, CardContent, InputAdornment, Typography, TextField, Grid, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import React, { useEffect, useState } from 'react';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {  Base_url } from '../../Config/BaseUrl';
import { PlansCard } from '../../../Components/PlansCard';

export const Plans = () => {
  const navigate = useNavigate();
  const [value, setValue] = React.useState(0);
  const [searchInput, setSearchInput] = React.useState('');
  const [plans, setPlans] = useState([]);
  
  // Filter states
  const [filters, setFilters] = useState({
    priceType: 'all', // 'all', 'yearly', 'monthly', etc.
    sortBy: 'name-asc', // 'name-asc', 'name-desc', 'price-asc', 'price-desc', 'date-desc', 'date-asc'
  });

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await axios.get(`${Base_url}plans`);
        console.log('Fetched plans:', response.data);
        setPlans(response.data);
      } catch (error) {
        console.error('Error fetching plans:', error);
      }
    };

    fetchPlans(); 
  }, []);

  const handelcreateplanClick = () => {
    navigate("createplan");
  };

  // Get unique price types from all plans
  const getAllPriceTypes = () => {
    const priceTypeSet = new Set();
    plans.forEach((plan) => {
      if (plan.priceType) {
        priceTypeSet.add(plan.priceType);
      }
    });
    return Array.from(priceTypeSet).sort();
  };

  // Filter function
  const applyFilters = (data) => {
    if (!data || data.length === 0) return [];

    let filtered = [...data];

    // Search filter
    if (searchInput.trim()) {
      const searchLower = searchInput.toLowerCase().trim();
      filtered = filtered.filter((plan) => {
        const name = (plan.name || '').toLowerCase();
        const price = (plan.price || '').toLowerCase();
        const features = (plan.features || '').toLowerCase();
        const priceType = (plan.priceType || '').toLowerCase();
        
        return (
          name.includes(searchLower) ||
          price.includes(searchLower) ||
          features.includes(searchLower) ||
          priceType.includes(searchLower)
        );
      });
    }

    // Price Type filter
    if (filters.priceType !== 'all') {
      filtered = filtered.filter((plan) => {
        return plan.priceType === filters.priceType;
      });
    }

    // Sort
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'name-asc':
          return (a.name || '').localeCompare(b.name || '');
        case 'name-desc':
          return (b.name || '').localeCompare(a.name || '');
        case 'price-asc':
          const priceA = parseFloat(a.price) || 0;
          const priceB = parseFloat(b.price) || 0;
          return priceA - priceB;
        case 'price-desc':
          const priceA2 = parseFloat(a.price) || 0;
          const priceB2 = parseFloat(b.price) || 0;
          return priceB2 - priceA2;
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
    setFilters((prev) => ({
      ...prev,
      [filterName]: value,
    }));
  };

  const handleResetFilter = () => {
    setSearchInput("");
    setFilters({
      priceType: 'all',
      sortBy: 'name-asc',
    });
  };

  // Apply filters to plans
  const filteredPlans = applyFilters(plans);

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
              <Box>
                <Typography sx={{
                  fontSize: { xs: "28px", sm: "32px", md: "40px" },
                  fontWeight: 600,
                  fontFamily: "sans-serif"
                }}>
                  Plans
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
                  onClick={handelcreateplanClick}
                >
                  Create Plan
                </Button>
              </Box>
            </Box>

            <Box sx={{ borderBottom: 1, borderColor: 'divider', marginTop: "20px" }}></Box>

            {/* Filters Section */}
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
                size='small'
                sx={{ m: 1, width: '250px' }}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment>,
                }}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by plan name, price, features..."
              />

              {/* Price Type Filter */}
              <FormControl size="small" sx={{ m: 1, minWidth: 150 }}>
                <InputLabel id="pricetype-filter-label">Price Type</InputLabel>
                <Select
                  labelId="pricetype-filter-label"
                  value={filters.priceType}
                  onChange={(e) => handleFilterChange('priceType', e.target.value)}
                  label="Price Type"
                >
                  <MenuItem value="all">All Price Types</MenuItem>
                  {getAllPriceTypes().map((priceType) => (
                    <MenuItem key={priceType} value={priceType}>
                      {priceType}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* Sort Filter */}
              <FormControl size="small" sx={{ m: 1, minWidth: 180 }}>
                <InputLabel id="sortby-filter-label">Sort By</InputLabel>
                <Select
                  labelId="sortby-filter-label"
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  label="Sort By"
                >
                  <MenuItem value="name-asc">Plan Name (A-Z)</MenuItem>
                  <MenuItem value="name-desc">Plan Name (Z-A)</MenuItem>
                  <MenuItem value="price-asc">Price (Low to High)</MenuItem>
                  <MenuItem value="price-desc">Price (High to Low)</MenuItem>
                  <MenuItem value="date-desc">Newest First</MenuItem>
                  <MenuItem value="date-asc">Oldest First</MenuItem>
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
              width: '100%',
              marginTop: '20px',
              height: { xs: 'auto', md: '70vh' },
              overflow: 'auto',
              padding: { xs: '10px', sm: '20px' },
            }}
          >
            <Grid container spacing={2}>
              {filteredPlans.length > 0 ? (
                filteredPlans.map((plan) => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={plan._id || plan.id} sx={{ display: 'flex', justifyContent: 'center' }}>
                    <PlansCard plan={plan} />
                  </Grid>
                ))
              ) : (
                <Grid item xs={12}>
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Typography variant="h6" color="text.secondary">
                      No plans found matching your filters
                    </Typography>
                  </Box>
                </Grid>
              )}
            </Grid>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};
