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
import { RatesCard } from "../../../Components/RatesCard";
import axios from "axios";
import { Base_url } from "../../Config/BaseUrl";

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
export const Rates = () => {
  const [value, setValue] = useState(0);
  const [searchInput, setSearchInput] = useState("");
  const [CategoriesData, setCategoriesData] = useState([]);
  const [SubCatogryData, setSubCatogryData] = useState({});
  const [sortOrder, setSortOrder] = useState("a-z"); // 'a-z', 'z-a', 'price-high', 'price-low'
  
  const handleChange = (event, newValue) => {
    setValue(newValue);
  };
  const handleChangetabs = (event, newValue) => {
    setValue(newValue);
  };

  // Filter and sort subcategories
  const getFilteredAndSortedData = () => {
    let allSubCategories = [];
    
    // Flatten all subcategories from all categories
    Object.entries(SubCatogryData).forEach(([category, subCategories]) => {
      subCategories.forEach((subCat) => {
        allSubCategories.push({
          ...subCat,
          categoryName: category
        });
      });
    });

    // Apply search filter
    let filtered = allSubCategories;
    if (searchInput.trim()) {
      filtered = allSubCategories.filter((item) =>
        item.name?.toLowerCase().includes(searchInput.toLowerCase().trim())
      );
    }

    // Apply sorting
    let sorted = [...filtered];
    switch (sortOrder) {
      case 'a-z':
        sorted.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        break;
      case 'z-a':
        sorted.sort((a, b) => (b.name || '').localeCompare(a.name || ''));
        break;
      case 'price-high':
        sorted.sort((a, b) => (parseFloat(b.price) || 0) - (parseFloat(a.price) || 0));
        break;
      case 'price-low':
        sorted.sort((a, b) => (parseFloat(a.price) || 0) - (parseFloat(b.price) || 0));
        break;
      default:
        break;
    }

    return sorted;
  };

  const handleSortChange = () => {
    const sortOptions = ['a-z', 'z-a', 'price-high', 'price-low'];
    const currentIndex = sortOptions.indexOf(sortOrder);
    const nextIndex = (currentIndex + 1) % sortOptions.length;
    setSortOrder(sortOptions[nextIndex]);
  };

  const getSortLabel = () => {
    switch (sortOrder) {
      case 'a-z':
        return 'A-Z';
      case 'z-a':
        return 'Z-A';
      case 'price-high':
        return 'Price ↓';
      case 'price-low':
        return 'Price ↑';
      default:
        return 'A-Z';
    }
  };

  const handleResetFilter = () => {
    setSearchInput("");
    setSortOrder("a-z");
  };
  const getCategories = async () => {
    try {
      const response = await axios.get(`${Base_url}categories`);
      setCategoriesData(response.data);
      console.log("Categories all", response.data);
      return response.data;
    } catch (error) {
      throw error.response.data;
    }
  };

  const getSubCategoriesByCategoryName = async (categoryName) => {
    try {
      const response = await axios.post(`${Base_url}subcategories/category`, {
        categoryName: categoryName
      });

      console.log("sub category data of selected category ==>", response.data);
      setSubCatogryData((prevData) => ({
        ...prevData,
        [categoryName]: response.data
      }));
    } catch (error) {
      setSubCatogryData((prevData) => ({
        ...prevData,
        [categoryName]: []
      }));
    }
  };

  useEffect(() => {
    getCategories();
  }, []);

  useEffect(() => {
    CategoriesData.forEach((category) => {
      getSubCategoriesByCategoryName(category.name);
    });
  }, [CategoriesData]);
  return (
    <Box>
      <Card sx={{ minHeight: "100vh" }}>
        <CardContent maxWidth="lg">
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
                  sx={{
                    fontSize: { xs: "28px", sm: "32px", md: "40px" },
                    fontWeight: 600,
                    fontFamily: "sans-serif",
                  }}
                >
                  Rates
                </Typography>
              </Box>
              {/*            

            <Box>
              <Button variant="outlined" style={{backgroundColor:"#FF86041A",color:"#FF8604",borderColor:"#FF8604"}}>Requests</Button>
              <Button variant="contained" style={{marginLeft:"20px",background:"#FF8604"}} startIcon={<AddIcon />} >Add Vendor</Button>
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
                    label="Retail Rates"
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
                gap: 1
              }}
            >
              {/* <TextField fullWidth label="Search" /> */}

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
              />

              <Button
                variant="contained"
                onClick={handleSortChange}
                sx={{
                  marginLeft: { xs: 0, sm: "20px" },
                  background: "black",
                  height: "33px",
                  width: { xs: "100%", sm: "auto" }
                }}
                startIcon={<FilterListIcon />}
              >
                {getSortLabel()}
              </Button>
              
              {searchInput && (
                <Button
                  variant="outlined"
                  onClick={handleResetFilter}
                  sx={{
                    marginLeft: { xs: 0, sm: "10px" },
                    height: "33px",
                    borderColor: "#d1d5db",
                    color: "#374151",
                    width: { xs: "100%", sm: "auto" }
                  }}
                >
                  Reset
                </Button>
              )}
            </Box>
          </Box>

          <Box
            sx={{
              width: "100%",
              marginTop: "20px",
              height: "100%",
              overflow: "auto",
            }}
          >
            <CustomTabPanel value={value} index={0}>
              {(() => {
                const filteredAndSorted = getFilteredAndSortedData();
                
                if (filteredAndSorted.length === 0) {
                  return (
                    <Box sx={{ textAlign: "center", py: 8 }}>
                      <Typography variant="h6" color="text.secondary">
                        {searchInput ? "No rates found matching your search" : "No rates available"}
                      </Typography>
                    </Box>
                  );
                }

                return (
                  <Grid container spacing={3}>
                    {filteredAndSorted.map((el, index) => (
                      <Grid item xs={12} sm={6} md={4} lg={3} key={el._id || el.id || index}>
                        <RatesCard Data={el} />
                      </Grid>
                    ))}
                  </Grid>
                );
              })()}
            </CustomTabPanel>

            {/* <CustomTabPanel value={value} index={1}>
        Item Two
      </CustomTabPanel>

      <CustomTabPanel value={value} index={2}>
        Item Three
      </CustomTabPanel>

      <CustomTabPanel value={value} index={3}>
        Item four
      </CustomTabPanel> */}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};
