import React from 'react'
import { Box, Button, Typography, Card, CardContent } from '@mui/material';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';

export const RatesCard = ({Data}) => {
  const formatPrice = (price) => {
    if (!price && price !== 0) return "N/A";
    const numPrice = parseFloat(price);
    if (isNaN(numPrice)) return price;
    // Format with commas for thousands
    return numPrice.toLocaleString('en-IN', {
      maximumFractionDigits: 2,
      minimumFractionDigits: 0
    });
  };

  return (
    <Card
      sx={{
        height: "100%",
        borderRadius: "8px",
        border: "1px solid #e5e7eb",
        boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
        transition: "all 0.2s ease-in-out",
        cursor: "pointer",
        "&:hover": {
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
          transform: "translateY(-2px)",
          borderColor: "#EE731B"
        }
      }}
    >
      <CardContent sx={{ p: 2.5, height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
        <Box>
          <Typography 
            sx={{
              fontSize: "16px",
              fontWeight: 600,
              color: "#111827",
              marginBottom: 1,
              lineHeight: 1.4,
              minHeight: "44px",
              display: "flex",
              alignItems: "center"
            }}
          >
            {Data.name || "N/A"}
          </Typography>
        </Box>

        <Box sx={{ 
          display: "flex", 
          alignItems: "baseline",
          gap: 0.5,
          marginTop: "auto",
          pt: 1,
          borderTop: "1px solid #f3f4f6"
        }}>
          <AttachMoneyIcon sx={{ fontSize: "20px", color: "#EE731B", mt: 0.5 }} />
          <Typography 
            sx={{
              fontSize: "24px",
              fontWeight: 700,
              color: "#111827",
              lineHeight: 1
            }}
          >
            {formatPrice(Data.price)}
          </Typography>
          {Data.unit && (
            <Typography 
              sx={{
                fontSize: "14px",
                color: "#6b7280",
                fontWeight: 500,
                ml: 0.5
              }}
            >
              / {Data.unit}
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  )
}
