import {
  Box,
  Button,
  Card,
  CardContent,
  InputAdornment,
  Typography,
  TextField,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  FormControl,
} from "@mui/material";
import React, { useEffect, useState, useCallback } from "react";


import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import DeleteIcon from "@mui/icons-material/Delete";
import * as XLSX from "xlsx";

import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Base_url } from "../../Config/BaseUrl";
import { GenralTabel } from "../../TabelComponents/GenralTable";
import { MarketRatesAIModal } from "./MarketRatesAIModal";

const column = [
  {name:"Sno"},
  {name:"Date"},
  {name:"Time"},
  {name:"State"},
  {name:"City"},
  {name:"Mandi Name"},
  {name:"Category"},
  {name:"SubCategory"},
  {name:"Price"},
  {name:"Price Diffrence"},
  {name:"Unit"},
  {name:"Action"},
];

export const MarketRates = () => {
  const navigate = useNavigate();
  const [states, setStates] = useState([]);
  const [selectedState, setSelectedState] = useState("All"); // State to store the selected state
  const [apiData, setApiData] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [update, setUpdate] = useState(0);
  const [mandiData, setMandiData] = useState([]);
  const [filteredMandiData, setFilteredMandiData] = useState([]);
  const [subCategoryData, setSubCategoryData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [value, setValue] = useState(0);
  const [row,setRows] = useState([]);
  const [MarketData, setMarketData] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedTime, setSelectedTime] = useState("10:00");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [aiModalOpen, setAiModalOpen] = useState(false);
  
  // Filter states
  const [filters, setFilters] = useState({
    state: 'all', // 'all' or specific state name
    city: 'all', // 'all' or specific city name
    category: 'all', // 'all' or specific category name
    subCategory: 'all', // 'all' or specific subCategory name
    sortBy: 'date-desc', // 'date-desc', 'date-asc', 'price-desc', 'price-asc', 'name-asc', 'name-desc', 'category-asc', 'category-desc'
  });

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const handleChangetabs = (event, newValue) => {
    setValue(newValue);
  };

  const getMandi = async () => {
    try {
      const response = await axios.get(`${Base_url}mandi`);
      setMandiData(response.data);
      // console.log("Mandis all", response.data);
      return response.data;
    } catch (error) {
      console.error("Failed to fetch mandis:", error);
    }
  };

  useEffect(() => {
    getMandi();
    getAllData();
  }, [update]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${Base_url}unifiedPinCode`);
        setApiData(response.data.data);
        const uniqueStates = [
          ...new Set(response.data.data.map((item) => item.state_name)),
        ];
        setStates(uniqueStates);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    

    fetchData();
  }, []);

  useEffect(() => {
    if (selectedState) {
      const filteredData = mandiData.filter(
        (mandi) => mandi.state === selectedState
      );
      setFilteredMandiData(filteredData);
    } else {
      setFilteredMandiData(mandiData);
    }
  }, [selectedState, mandiData]);

  const handleView = (id) => {
    navigate(`/market-rates-view/${id}`);
  };

  // handleStateChange is now integrated into handleFilterChange
  // This function is kept for Excel export compatibility
  const handleStateChange = (event) => {
    // Update filter state
    const newState = event.target.value === "All" || event.target.value === 'all' ? 'all' : event.target.value;
    setFilters((prev) => ({
      ...prev,
      state: newState,
      city: 'all', // Reset city when state changes
    }));
    // Also update selectedState for Excel download compatibility
    setSelectedState(event.target.value === 'all' ? "All" : event.target.value);
  };

  // Get unique cities from MarketData (filtered by selected state if applicable)
  const getAllCities = () => {
    const citySet = new Set();
    MarketData.forEach((item) => {
      if (item.City) {
        // If state filter is set, only include cities from that state
        if (filters.state === 'all' || item.State === filters.state) {
          citySet.add(item.City);
        }
      }
    });
    return Array.from(citySet).sort();
  };

  // Get unique categories from MarketData
  const getAllCategories = () => {
    const categorySet = new Set();
    MarketData.forEach((item) => {
      if (item.Category && item.Category !== 'N/A') {
        categorySet.add(item.Category);
      }
    });
    return Array.from(categorySet).sort();
  };

  // Get unique subcategories from MarketData (filtered by selected category if applicable)
  const getAllSubCategories = () => {
    const subCategorySet = new Set();
    MarketData.forEach((item) => {
      if (item.SubCategory && item.SubCategory !== 'N/A') {
        // If category filter is set, only include subcategories from that category
        if (filters.category === 'all' || item.Category === filters.category) {
          subCategorySet.add(item.SubCategory);
        }
      }
    });
    return Array.from(subCategorySet).sort();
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
        // Also update selectedState for Excel export compatibility
        setSelectedState(value === 'all' ? "All" : value);
      }
      // Reset subCategory filter when category changes
      if (filterName === 'category' && value !== prev.category) {
        newFilters.subCategory = 'all';
      }
      return newFilters;
    });
  };

  const handleResetFilter = () => {
    setSearchInput("");
    setFromDate("");
    setToDate("");
    setSelectedState("All");
    setFilters({
      state: 'all',
      city: 'all',
      category: 'all',
      subCategory: 'all',
      sortBy: 'date-desc',
    });
  };

  const getSubCategoriesByCategoryName = async (categoryName) => {
    // console.log('Getting SubCategories', categoryName);
    try {
      const response = await axios.post(`${Base_url}subcategories/category`, {
        categoryName: categoryName
      });

      console.log("sub category data of selected category ==>", response.data);
      setSubCategoryData((prevData) => ({
        ...prevData,
        [categoryName]: response.data
      }));
      setLoading(false); // Set loading to false after data is fetched
    } catch (error) {
      // console.log("Error getting subcategory ==>", error);
      setSubCategoryData((prevData) => ({
        ...prevData,
        [categoryName]: []
      }));
      setLoading(false); // Set loading to false if there is an error
      setError(true); // Set error to true if there is an error
    }
  };

  useEffect(() => {
    mandiData.forEach(mandi => {
      mandi.categories.forEach(category => {
        getSubCategoriesByCategoryName(category);
      });
    });
  }, [mandiData]);

  const handleExport = () => {
    const dataToExport = [];
    
    // Get default date and time if inputs are blank
    const exportDate = selectedDate || new Date().toISOString().split('T')[0];
    const exportTime = selectedTime || "10:00";
    
    // Convert 24-hour time to 12-hour format
    const convertTo12Hour = (time24) => {
      const [hours, minutes] = time24.split(':');
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const hour12 = hour % 12 || 12;
      return `${hour12.toString().padStart(2, '0')}:${minutes} ${ampm}`;
    };
    
    const formattedTime = convertTo12Hour(exportTime);

    // Group data by subcategory instead of mandi
    const groupKey = (item) => `${item.Category || item.category || ''}|${item["Sub Category"] || item.SubCategory || item.subCategory || ''}`;
    let grouped = {};
    let dataSource = row.length > 0 ? row : null;
    if (!dataSource) {
      // Build dataSource from mandiData and subCategoryData as before, but in the new column order
      dataSource = [];
      const filteredMandiForExport = selectedState && selectedState !== "All" 
        ? mandiData.filter(mandi => mandi.state === selectedState)
        : mandiData;
      filteredMandiForExport.forEach((mandi) => {
        mandi.categories.forEach((category) => {
          const subCategories = subCategoryData[category] || [];
          if (subCategories.length > 0) {
            subCategories.forEach((subCategory) => {
              dataSource.push({
                "Mandi Name": mandi.mandiname || "N/A",
                Date: exportDate,
                Category: category || "N/A",
                "Sub Category": subCategory.name || "N/A",
                Time: formattedTime,
                Price: 0,
                Unit: "Kg"
              });
            });
          } else {
            dataSource.push({
              "Mandi Name": mandi.mandiname || "N/A",
              Date: exportDate,
              Category: category || "N/A",
              "Sub Category": "N/A",
              Time: formattedTime,
              Price: 0,
              Unit: "Kg"
            });
          }
        });
      });
    }
    // Group rows by subcategory
    dataSource.forEach((item) => {
      const key = groupKey(item);
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(item);
    });
    // Export without Sr No, State, and City
    Object.keys(grouped).forEach((key) => {
      const rows = grouped[key];
      rows.forEach((item) => {
        dataToExport.push({
          "Mandi Name": item["Mandi Name"] || "N/A",
          Date: item.Date || item.date || exportDate,
          Category: item.Category || "N/A",
          "Sub Category": item["Sub Category"] || item.SubCategory || item.subCategory || "N/A",
          Time: item.Time || formattedTime,
          Price: item.Price || 0,
          Unit: item.Unit || "Kg"
        });
      });
    });

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    // Set custom column widths (removed Sr No, State, and City columns)
    worksheet['!cols'] = [
      { wch: 20 }, // Mandi Name
      { wch: 12 }, // Date
      { wch: 20 }, // Category
      { wch: 20 }, // Sub Category
      { wch: 10 }, // Time
      { wch: 10 }, // Price
      { wch: 8 },  // Unit
    ];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Market Rates");
    XLSX.writeFile(workbook, "MarketRates.xlsx");
  };

  const handleImport = (event) => {
    console.log("handleImport ===>",event);
    const file = event.target.files[0];
    const reader = new FileReader();
  
    reader.onload = (e) => {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: "array" });
  
      // Get the first sheet's name and its content
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
  
      // Convert the sheet into JSON
      const jsonData = XLSX.utils.sheet_to_json(worksheet);
      console.log("jsonData ===>",jsonData);
  
      // Function to format date to YYYY-MM-DD format
      const formatDate = (dateStr) => {
        if (!dateStr || dateStr === "N/A") return selectedDate;
        
        const dateString = String(dateStr).trim();
        
        // If already in YYYY-MM-DD format, return as is
        if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
          return dateString;
        }
        
        // If in DD-MM-YYYY format, convert to YYYY-MM-DD
        if (/^\d{2}-\d{2}-\d{4}$/.test(dateString)) {
          const [day, month, year] = dateString.split('-');
          return `${year}-${month}-${day}`;
        }
        
        // If in DD/MM/YYYY format, convert to YYYY-MM-DD
        if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) {
          const [day, month, year] = dateString.split('/');
          return `${year}-${month}-${day}`;
        }
        
        // Check if it's an Excel date serial number (number format)
        const dateNumber = parseFloat(dateString);
        if (!isNaN(dateNumber) && dateNumber > 0) {
          // Excel date serial numbers start from January 1, 1900
          // Convert Excel serial number to JavaScript Date
          const excelEpoch = new Date(1900, 0, 1); // January 1, 1900
          const millisecondsPerDay = 24 * 60 * 60 * 1000;
          const dateObj = new Date(excelEpoch.getTime() + (dateNumber - 1) * millisecondsPerDay);
          
          if (!isNaN(dateObj.getTime())) {
            return dateObj.toISOString().split('T')[0];
          }
        }
        
        // Try to parse as Date object (for other date formats)
        const dateObj = new Date(dateString);
        if (!isNaN(dateObj.getTime())) {
          return dateObj.toISOString().split('T')[0];
        }
        
        // Default fallback
        return selectedDate;
      };

      // Transform the data into the required format with case-insensitive matching
      const transformedData = jsonData
        .map((row) => {
          const category = row.Category;
          const subCategory = row["Sub Category"];
          const mandiName = row["Mandi Name"];
          const price = row.Price || "0";
          const date = formatDate(row.Date);
          // Time conversion: handle Excel decimal time
          let time = row.Time;
          if (typeof time === 'number' || (!isNaN(time) && time !== null && time !== undefined && time !== '')) {
            // Excel time as decimal (e.g., 0.416666...)
            const excelTime = parseFloat(time);
            if (!isNaN(excelTime) && excelTime >= 0 && excelTime < 1) {
              const totalMinutes = Math.round(excelTime * 24 * 60);
              let hours = Math.floor(totalMinutes / 60);
              let minutes = totalMinutes % 60;
              const ampm = hours >= 12 ? 'PM' : 'AM';
              hours = hours % 12;
              if (hours === 0) hours = 12;
              time = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')} ${ampm}`;
            }
          }
          if (!time || time === 'N/A') time = '10:00 AM';
          const unit = row.Unit || "Kg";
          
          // Case-insensitive mandi lookup by Mandi Name and Category only
          const mandi = mandiData.find((mandi) => 
            (mandi.categories || []).some(cat => (cat || '').toLowerCase() === (category || '').toLowerCase()) && 
            (mandi.mandiname || '').toLowerCase() === (mandiName || '').toLowerCase()
          );
          const mandiId = mandi ? mandi._id : "N/A";
          return {
            mandiId,
            category,
            subCategory,
            price,
            date,
            time,
            unit
          };
        })
        .filter(item => {
          // Convert price to number if possible
          const priceValue = typeof item.price === 'string' ? item.price.trim() : item.price;
          const priceNum = Number(priceValue);

          // Skip if price is not a valid number, is 0, or is blank/NA
          const isValidPrice = (
            priceValue !== '' &&
            priceValue !== null &&
            priceValue !== undefined &&
            priceValue.toString().toLowerCase() !== 'na' &&
            priceValue.toString().toLowerCase() !== 'n/a' &&
            !isNaN(priceNum) &&
            priceNum !== 0
          );

          // Skip rows where mandiId is "N/A" (no matching mandi found)
          const isValidMandi = item.mandiId !== "N/A";

          // If valid, also set price as a number
          if (isValidPrice && isValidMandi) item.price = priceNum;

          return isValidPrice && isValidMandi;
        });
  
      handleSaveAll(transformedData);
    };
  
    reader.readAsArrayBuffer(file);
  };
      
      const handleSaveAll = async (changes) => {
        console.log("Saving changes", changes);
      
        // Filter out invalid entries (those with mandiId: "N/A")
        const validChanges = changes.filter(change => change.mandiId !== "N/A");
        const invalidCount = changes.length - validChanges.length;
        
        if (validChanges.length === 0) {
          alert(`No valid entries to save. ${invalidCount} entries were skipped due to invalid mandi data.`);
          return;
        }
        
        if (invalidCount > 0) {
          alert(`Warning: ${invalidCount} entries were skipped due to invalid mandi data. Only ${validChanges.length} valid entries will be saved.`);
        }
      
        try {
          const result = await axios.post(
            `${Base_url}mandiRates/mandi-prices`,
            {
              mandiPrices: validChanges,
            }
          );

          // console.log("Category prices saved successfully:", result);
          setUpdate((prev)=>prev+1)
          if (result.status === 200) {
            alert(`Category prices saved successfully. ${validChanges.length} entries processed.`);
          }

        } catch (error) {
          console.error("Error saving category prices:", error);
          alert("Failed to save category prices: " + (error.response?.data?.message || error.message));
        }
      };

      const formatDateTime = (isoString) => {
        const date = new Date(isoString);
        
        let day = date.getDate().toString().padStart(2, '0');
        let month = (date.getMonth() + 1).toString().padStart(2, '0'); // Months are 0-based
        let year = date.getFullYear();
        
        let hours = date.getHours();
        let minutes = date.getMinutes().toString().padStart(2, '0');
        
        let amPm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12 || 12; // Convert 24-hour time to 12-hour
        
        return `${day}-${month}-${year} ${hours}:${minutes} ${amPm}`;
      };

      const handleDelete = useCallback(async (mandiId, category, subCategory) => {
        if (!mandiId || !category || !subCategory) {
          alert("Missing required information to delete this price.");
          return;
        }

        // Confirm deletion
        const confirmDelete = window.confirm(
          `Are you sure you want to delete the price for ${category} - ${subCategory}?`
        );

        if (!confirmDelete) {
          return;
        }

        try {
          // Encode category and subCategory for URL
          const encodedCategory = encodeURIComponent(category);
          const encodedSubCategory = encodeURIComponent(subCategory);
          
          const response = await axios.delete(
            `${Base_url}mandiRates/${mandiId}/${encodedCategory}/${encodedSubCategory}`
          );

          if (response.status === 200) {
            alert("Price deleted successfully!");
            setUpdate((prev) => prev + 1); // Refresh data
          }
        } catch (error) {
          console.error("Error deleting price:", error);
          alert("Failed to delete price: " + (error.response?.data?.message || error.message));
        }
      }, []);

  const getAllData = async () => {
    try {
      const response = await axios.get(`${Base_url}mandiRates`);
      const allData = response.data;
      console.log("get DAta ===>",allData);
      
      // Debug: Check for null mandi values
      const nullMandiItems = allData.filter(item => !item.mandi);
      if (nullMandiItems.length > 0) {
        console.warn("Found items with null mandi:", nullMandiItems.length);
      }
      const latestData = Object.values(
        allData.reduce((acc, curr) => {
          const mandi = curr.mandi;
          if (mandi && mandi._id) {
            const mandiId = mandi._id;
            if (
              !acc[mandiId] ||
              new Date(acc[mandiId].updatedAt) < new Date(curr.updatedAt)
            ) {
              acc[mandiId] = curr;
            }
          }
          return acc;
        }, {})
      );
      
      const filteredData = latestData.filter(
        (item) => item.mandi && item.mandi.mandiname
      );
      let globalSno = 1; // Global serial number counter
      const tableRows = filteredData.flatMap((item, index) => {
        // Check if categoryPrices exists and is an array
        if (!item.categoryPrices || !Array.isArray(item.categoryPrices)) {
          return [];
        }
        
        return item.categoryPrices.map((price, subIndex) => {
          // Format the date properly and handle invalid dates
          let formattedDate;
          try {
            const date = new Date(price.date);
            if (isNaN(date.getTime())) {
              // If date is invalid, use today's date as fallback
              formattedDate = new Date().toISOString().split('T')[0];
              console.warn("Invalid date found in database:", price.date, "using fallback date:", formattedDate);
            } else {
              formattedDate = date.toISOString().split('T')[0]; // This will give YYYY-MM-DD format
            }
          } catch (error) {
            formattedDate = new Date().toISOString().split('T')[0];
            console.warn("Error processing date:", price.date, "using fallback date:", formattedDate);
          }
          
          return {
            Sno: globalSno++, // Use global counter and increment
            date: formattedDate, // Use the formatted date
            Time: price.time || "N/A",
            State: item.mandi?.state || "N/A",
            City: item.mandi?.city || "N/A",
            "Mandi Name": item.mandi?.mandiname || "N/A",
            Category: price.category || "N/A",
            SubCategory: price.subCategory || "N/A",
            Price: price.price || 0,
            "Price Difference": price.priceDifference?.difference || 0,
            Unit: price.unit || "Kg",
            mandiId: item.mandi?._id || null,
            Action: null, // Will be set in useEffect for filtered data
          };
        });
      });
      
      console.log("Formatted Table Rows:", tableRows);
      setMarketData(tableRows);
      setRows(tableRows);
    } catch (error) {
      console.error("Error fetching all data:", error);
    }
  };


  useEffect(() => {
    let filteredData = [...MarketData]; // Start with all data
    
    // Apply state filter
    if (filters.state !== 'all') {
      filteredData = filteredData.filter(item => item.State === filters.state);
    }
    
    // Apply city filter
    if (filters.city !== 'all') {
      filteredData = filteredData.filter(item => item.City === filters.city);
    }
    
    // Apply category filter
    if (filters.category !== 'all') {
      filteredData = filteredData.filter(item => item.Category === filters.category);
    }
    
    // Apply subCategory filter
    if (filters.subCategory !== 'all') {
      filteredData = filteredData.filter(item => item.SubCategory === filters.subCategory);
    }
    
    // Apply date range filter if both dates are selected
    if (fromDate && toDate) {
      filteredData = filteredData.filter(item => {
        try {
          // Convert the item's date to start of day
          const itemDate = new Date(item.date);
          
          // Check if date is valid
          if (isNaN(itemDate.getTime())) {
            return false; // Skip invalid dates
          }
          
          // Set time to start of day for comparison
          const itemDateStart = new Date(itemDate.getFullYear(), itemDate.getMonth(), itemDate.getDate());
          
          // Convert from and to dates to start and end of day
          const from = new Date(fromDate + 'T00:00:00');
          const to = new Date(toDate + 'T23:59:59.999');
          
          return itemDateStart >= from && itemDateStart <= to;
        } catch (error) {
          console.error("Error filtering date:", error, "for item:", item);
          return false;
        }
      });
    }
    
    // Apply search filter if search input is provided
    if (searchInput && searchInput.trim() !== "") {
      const searchTerm = searchInput.toLowerCase().trim();
      filteredData = filteredData.filter(item => 
        (item.State && item.State.toLowerCase().includes(searchTerm)) ||
        (item.City && item.City.toLowerCase().includes(searchTerm)) ||
        (item["Mandi Name"] && item["Mandi Name"].toLowerCase().includes(searchTerm)) ||
        (item.Category && item.Category.toLowerCase().includes(searchTerm)) ||
        (item.SubCategory && item.SubCategory.toLowerCase().includes(searchTerm)) ||
        (item.Price && String(item.Price).includes(searchTerm)) ||
        (item.Unit && item.Unit.toLowerCase().includes(searchTerm))
      );
    }

    // Apply sorting
    filteredData.sort((a, b) => {
      switch (filters.sortBy) {
        case 'date-desc':
          return new Date(b.date || 0) - new Date(a.date || 0);
        case 'date-asc':
          return new Date(a.date || 0) - new Date(b.date || 0);
        case 'price-desc':
          return (b.Price || 0) - (a.Price || 0);
        case 'price-asc':
          return (a.Price || 0) - (b.Price || 0);
        case 'name-asc':
          return (a["Mandi Name"] || '').localeCompare(b["Mandi Name"] || '');
        case 'name-desc':
          return (b["Mandi Name"] || '').localeCompare(a["Mandi Name"] || '');
        case 'category-asc':
          return (a.Category || '').localeCompare(b.Category || '');
        case 'category-desc':
          return (b.Category || '').localeCompare(a.Category || '');
        default:
          return 0;
      }
    });
    
    // Add delete button to each row and filter out mandiId from display
    const columnNames = column.map(col => col.name);
    // Map column names to actual data keys
    const columnToKeyMap = {
      "Date": "date",
      "Price Diffrence": "Price Difference",
    };
    
    filteredData = filteredData.map(item => {
      // Create a new object with only the columns we want to display
      const displayRow = {};
      columnNames.forEach(colName => {
        if (colName === "Action") {
          displayRow[colName] = (
            <Button
              variant="contained"
              color="error"
              size="small"
              startIcon={<DeleteIcon />}
              onClick={() => handleDelete(item.mandiId, item.Category, item.SubCategory)}
              disabled={!item.mandiId || item.Category === "N/A" || item.SubCategory === "N/A"}
            >
              Delete
            </Button>
          );
        } else {
          // Use mapped key if exists, otherwise use column name as-is
          const dataKey = columnToKeyMap[colName] || colName;
          displayRow[colName] = item[dataKey];
        }
      });
      return displayRow;
    });
    
    setRows(filteredData);
  }, [filters, MarketData, fromDate, toDate, searchInput, handleDelete]);
 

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
                  Market Rates 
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
                    marginRight: { xs: 0, sm: "10px" },
                    width: { xs: "100%", sm: "auto" }
                  }}
                  onClick={handleExport}
                >
                  Download Excel
                </Button>
                <Button
                  variant="contained"
                  component="label"
                  sx={{ 
                    marginRight: { xs: 0, sm: "10px" },
                    width: { xs: "100%", sm: "auto" }
                  }}
                >
                  Upload Excel
                  <input
                    type="file"
                    hidden
                    onChange={handleImport}
                  />
                </Button>
                <Button
                  variant="contained"
                  onClick={() => setAiModalOpen(true)}
                  sx={{ 
                    backgroundColor: "#65be34",
                    width: { xs: "100%", sm: "auto" }
                  }}
                >
                  Market Rates AI
                </Button>
              </Box>
            </Box>

            <Box
              sx={{
                borderBottom: 1,
                borderColor: "divider",
                marginTop: "20px",
              }}
            ></Box>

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
                  {states.map((state) => (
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
                  {getAllCategories().map((category) => (
                    <MenuItem key={category} value={category}>
                      {category}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {/* SubCategory Filter */}
              <FormControl size="small" sx={{ m: { xs: 0.5, sm: 1 }, minWidth: { xs: '100%', sm: 150 }, width: { xs: '100%', sm: 'auto' } }}>
                <InputLabel id="subcategory-filter-label">SubCategory</InputLabel>
                <Select
                  labelId="subcategory-filter-label"
                  value={filters.subCategory}
                  onChange={(e) => handleFilterChange('subCategory', e.target.value)}
                  label="SubCategory"
                  disabled={filters.category === 'all'}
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
              <FormControl size="small" sx={{ m: { xs: 0.5, sm: 1 }, minWidth: { xs: '100%', sm: 180 }, width: { xs: '100%', sm: 'auto' } }}>
                <InputLabel id="sortby-filter-label">Sort By</InputLabel>
                <Select
                  labelId="sortby-filter-label"
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  label="Sort By"
                >
                  <MenuItem value="date-desc">Newest First</MenuItem>
                  <MenuItem value="date-asc">Oldest First</MenuItem>
                  <MenuItem value="price-desc">Price (High to Low)</MenuItem>
                  <MenuItem value="price-asc">Price (Low to High)</MenuItem>
                  <MenuItem value="name-asc">Mandi Name (A-Z)</MenuItem>
                  <MenuItem value="name-desc">Mandi Name (Z-A)</MenuItem>
                  <MenuItem value="category-asc">Category (A-Z)</MenuItem>
                  <MenuItem value="category-desc">Category (Z-A)</MenuItem>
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

          <Box sx={{marginTop: { xs: 2, sm: 2.5 }}}>
            <InputLabel>Filter by Date Range</InputLabel>
            <Box sx={{
              display: 'flex', 
              flexDirection: { xs: 'column', sm: 'row' },
              gap: { xs: 2, sm: '10px' }, 
              alignItems: { xs: 'stretch', sm: 'center' },
              marginTop: { xs: 2, sm: 2.5 }
            }}>
              <TextField
                type="date"
                label="From Date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                size="small"
                sx={{width: { xs: "100%", sm: "200px" }}}
                InputLabelProps={{
                  shrink: true,
                }}
                InputProps={{
                  style: { paddingTop: '8px', paddingBottom: '8px' }
                }}
              />
              <Typography sx={{ 
                display: { xs: 'none', sm: 'block' },
                alignSelf: { xs: 'auto', sm: 'center' }
              }}>
                to
              </Typography>
              <TextField
                type="date"
                label="To Date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                size="small"
                sx={{width: { xs: "100%", sm: "200px" }}}
                InputLabelProps={{
                  shrink: true,
                }}
                InputProps={{
                  style: { paddingTop: '8px', paddingBottom: '8px' }
                }}
              />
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
            <GenralTabel rows={row} column={column} itemName="market rates" />
          </Box>
        </CardContent>
      </Card>
      <MarketRatesAIModal
        modalVisible={aiModalOpen}
        setModalVisible={setAiModalOpen}
        onSuccess={() => {
          setUpdate((prev) => prev + 1);
        }}
      />
    </Box>
  );
};