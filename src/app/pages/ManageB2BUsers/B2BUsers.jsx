
import { Box, Button, Card, CardContent, CardHeader, Typography } from '@mui/material'
import React, { useEffect, useState } from 'react'
import { ThemColor } from '../../Them/ThemColor'
import TuneIcon from '@mui/icons-material/Tune';
import TextField from '@mui/material/TextField';
import Stack from '@mui/material/Stack';
import Autocomplete from '@mui/material/Autocomplete';
import { GenralTabel } from '../../TabelComponents/GenralTable';
import DeleteIcon from '@mui/icons-material/Delete';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import { useNavigate } from 'react-router-dom';
import EditIcon from '@mui/icons-material/Edit';
import { AddCircle } from '@mui/icons-material';
import { Base_url } from '../../Config/BaseUrl';
import axios from 'axios';
const column = [
  { name: "Name" },
  {name: "Total Products"},
  { name: "Created At" },
  { name: "Action" },
  { name: "Delete" },
];
export const B2BUsers = () => {
    const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [rows,setrows] = useState([])
  const [update,setupdate] = useState([])
  const handelViewClick=(id)=>{
    navigate(`/categories_view/${id}`);
  }

  const handelAddUser=()=>{
    navigate("/b2b_users_add/")
  }
 
  const fetchUser = async () => {
    try {
      const response = await axios.get(`${Base_url}api/users`);

      if (response.status === 200) {
        const fetchedCategories = response.data;
        setCategories(fetchedCategories);
        const FormatedData = fetchedCategories.map((el,index)=>{
          const rowData = {
            "Name": (
              <Box>
                <Typography component="div" sx={{ fontWeight: 600, fontSize: "14px", color: "#111827" }}>
                  {el.name || "N/A"}
                </Typography>
                <Typography component="div" sx={{ fontSize: "12px", color: "#6b7280", marginTop: "4px" }}>
                  {el.email || "N/A"}
                </Typography>
              </Box>
            ),
            "Total Products":"0",
            "Created At":el.createdAt,
            "Action":<EditIcon onClick={()=>handelViewClick(el._id)} style={{ color: `${ThemColor.icon}` }} />,
            "Delete":<DeleteIcon color="error" onClick={()=>deleteUser(el._id)} />
          };
          // Explicitly ensure Email key doesn't exist
          if (rowData["Email"]) {
            delete rowData["Email"];
          }
          if (rowData["email"]) {
            delete rowData["email"];
          }
          return rowData;
        })
        setrows(FormatedData)
        console.log('Columns:', column);
        console.log('Sample row data:', FormatedData[0]);
      } else {
        console.error('Error fetching categories:', response.statusText);
      }
    } catch (error) {
      console.error('Error:', error.message);
    }
  };

  const deleteUser = async(ID) => {
    try{
      const res = await axios.delete(`${Base_url}api/category/${ID}`);
      console.log(res)
      setupdate((prev)=>prev+1)
    }
    catch(err){
      console.log("Error",err)
    }
  }


  useEffect(()=>{
    fetchUser()
  },[update])

  // Debug: Log column configuration
  useEffect(() => {
    console.log('B2BUsers - Column configuration:', column);
    console.log('B2BUsers - Column names:', column.map(c => c.name));
    if (rows.length > 0) {
      console.log('B2BUsers - Sample row keys:', Object.keys(rows[0]));
    }
  }, [column, rows])
  return (
    <Box >

       <Card>
        <CardContent>
          <Box sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
            gap: { xs: 2, sm: 0 }
          }}>
          

            <Box sx={{
              width: { xs: "100%", sm: "30%" },
              height: "50px"
            }}>
            <Autocomplete
        freeSolo
        id="free-solo-2-demo"
        disableClearable
        options={rows.map((option) => option.Category)}
        renderInput={(params) => (
          <TextField
            {...params}
            label="Search..."
            InputProps={{
              ...params.InputProps,
              type: 'search',
            }}
          />
        )}
      />
            </Box>

            <Box sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              gap: { xs: 1, sm: 0 },
              width: { xs: "100%", sm: "auto" }
            }}>
              <Button 
                variant='contained' 
                startIcon={<AddCircle />} 
                onClick={handelAddUser} 
                sx={{
                  backgroundColor: `${ThemColor.buttons}`,
                  marginRight: { xs: 0, sm: "15px" },
                  width: { xs: "100%", sm: "auto" }
                }}
              >
                Create new
              </Button>
              <Button 
                variant='contained' 
                sx={{
                  backgroundColor: `${ThemColor.buttons}`,
                  width: { xs: "100%", sm: "auto" }
                }}
              >
                <TuneIcon />
              </Button>
            </Box>
           
          </Box>
        </CardContent>
       </Card>

       <Box sx={{
         marginTop: "-2px",
         width: "100%",
         overflowX: "auto"
       }}>
          <GenralTabel column={column} rows={rows} />
       </Box>
   </Box>
  )
}
