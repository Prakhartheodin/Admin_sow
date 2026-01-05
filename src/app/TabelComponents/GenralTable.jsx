import React, { useState, useId } from 'react';
import { Box, Button, Typography, FormControl, Select, MenuItem, IconButton } from '@mui/material';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import {
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { restrictToHorizontalAxis } from '@dnd-kit/modifiers';
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

export const GenralTabel = (props) => {
  const { rows, column } = props;
  const tableId = useId();

  // Initialize state unconditionally - ALL HOOKS MUST BE CALLED BEFORE ANY EARLY RETURNS
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Merge View, Update, Delete columns into Action column
  // Handle case where column might be undefined/null - use empty array as fallback
  const safeColumn = column || [];
  const processedColumns = [];
  const actionColumnIndices = [];
  let hasActionColumn = false;

  safeColumn.forEach((col, idx) => {
    if (!col || !col.name) return; // Skip invalid column entries
    const colName = col.name.toLowerCase().trim();
    if (colName === 'view' || colName === 'update' || colName === 'delete') {
      if (!hasActionColumn) {
        processedColumns.push({ name: "Action", id: `col-${processedColumns.length}` });
        hasActionColumn = true;
      }
      actionColumnIndices.push(idx);
    } else {
      processedColumns.push({ ...col, id: `col-${processedColumns.length}` });
    }
  });

  // Initialize column order state - MUST BE BEFORE EARLY RETURN
  const [columnOrder, setColumnOrder] = useState(() => 
    processedColumns.map((col) => col.id)
  );

  // Drag and drop sensors - MUST BE BEFORE EARLY RETURN
  // Configure activation distance to prevent accidental drags
  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 200,
        tolerance: 5,
      },
    }),
    useSensor(KeyboardSensor, {})
  );

  // Validate column prop AFTER all hooks - CRITICAL: Only use provided column prop, never auto-generate
  if (!column || !Array.isArray(column) || column.length === 0) {
    console.error('GenralTabel: column prop is required and must be a non-empty array');
    return (
      <Box sx={{ textAlign: "center", py: 4 }}>
        <Typography variant="h6" color="error">
          Table configuration error: columns are required
        </Typography>
      </Box>
    );
  }

  // Handle empty rows - use empty array as fallback but continue rendering table header
  const safeRows = rows || [];

  // Reorder columns based on columnOrder state
  // CRITICAL: Only use columns from the column prop, never auto-generate from row data
  const orderedColumns = columnOrder.map((colId) => {
    return processedColumns.find((col) => col.id === colId);
  }).filter(Boolean);

  // Debug: Log column configuration to help identify issues
  if (process.env.NODE_ENV === 'development') {
    console.log('GenralTabel - Column prop:', column.map(c => c.name));
    console.log('GenralTabel - Processed columns:', processedColumns.map(c => c.name));
    console.log('GenralTabel - Ordered columns:', orderedColumns.map(c => c.name));
    if (rows && rows.length > 0) {
      console.log('GenralTabel - Sample row keys:', Object.keys(rows[0]));
    }
  }

  // Get list of valid column names from column prop (case-insensitive)
  const validColumnNames = new Set(
    column.map(col => col.name.toLowerCase().trim())
  );

  // Process rows to merge View, Update, Delete into Action
  // CRITICAL: Filter out any row keys that don't match columns in the column prop
  const processedRows = safeRows.map((row) => {
    const processedRow = {};
    
    // Only include keys that match columns in the column prop
    column.forEach((col) => {
      const colName = col.name;
      // Try exact match first
      if (row[colName] !== undefined) {
        processedRow[colName] = row[colName];
        return;
      }
      // Try case-insensitive match
      const rowKey = Object.keys(row).find(
        key => key.toLowerCase() === colName.toLowerCase()
      );
      if (rowKey) {
        processedRow[colName] = row[rowKey];
        return;
      }
      // Try with spaces removed and case-insensitive
      const normalizedColName = colName.replace(/\s+/g, '').toLowerCase();
      const normalizedRowKey = Object.keys(row).find(
        key => key.replace(/\s+/g, '').toLowerCase() === normalizedColName
      );
      if (normalizedRowKey) {
        processedRow[colName] = row[normalizedRowKey];
      }
    });
    
    // Handle Action column merging (View, Update, Delete)
    if (actionColumnIndices.length > 0) {
      const actionItems = [];
      actionColumnIndices.forEach((idx) => {
        const colName = column[idx].name;
        // Try to find the value using case-insensitive matching from original row
        const rowKey = Object.keys(row).find(
          key => key.toLowerCase() === colName.toLowerCase()
        );
        if (rowKey && row[rowKey]) {
          actionItems.push(row[rowKey]);
        }
      });

      if (actionItems.length > 0) {
        processedRow["Action"] = (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {actionItems.map((item, idx) => (
              <Box key={idx}>{item}</Box>
            ))}
          </Box>
        );
      }
    }

    return processedRow;
  });

  // Calculate pagination
  const totalPages = Math.ceil(processedRows.length / rowsPerPage);
  const paginatedRows = processedRows.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const handleChangePage = (newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  // Drag and drop handler
  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active && over && active.id !== over.id) {
      setColumnOrder((items) => {
        const oldIndex = items.indexOf(active.id);
        const newIndex = items.indexOf(over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  // Draggable Header Cell Component
  const DraggableHeader = ({ col, colIndex }) => {
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
      isDragging,
    } = useSortable({ id: col.id });

    // Build style object - CRITICAL: transform breaks sticky, so only apply when dragging
    const headerStyle = {
      padding: "16px",
      textAlign: "left",
      fontWeight: 600,
      fontSize: "13px",
      color: "#374151",
      letterSpacing: "0.01em",
      textTransform: "uppercase",
      borderBottom: "2px solid #e5e7eb",
      backgroundColor: "#f9fafb",
      boxShadow: isDragging 
        ? "0 4px 6px -1px rgba(0, 0, 0, 0.2)" 
        : "0 2px 2px -1px rgba(0, 0, 0, 0.1)",
    };

    // When dragging: use relative positioning with transform
    // When NOT dragging: use sticky positioning WITHOUT any transform property
    // CRITICAL: Any transform property (even "none") can break sticky positioning
    // Check if transform exists and has non-zero values
    const hasActiveTransform = transform && (
      (transform.x !== undefined && transform.x !== 0) || 
      (transform.y !== undefined && transform.y !== 0)
    );
    
    if (isDragging && hasActiveTransform) {
      headerStyle.transform = CSS.Translate.toString(transform);
      headerStyle.transition = transition || "none";
      headerStyle.opacity = 0.5;
      headerStyle.position = "relative";
      headerStyle.zIndex = 20;
    } else {
      // Sticky positioning - NO transform property at all
      headerStyle.position = "sticky";
      headerStyle.top = 0;
      headerStyle.zIndex = 10;
    }

    return (
      <th
        ref={setNodeRef}
        style={headerStyle}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <Box
            sx={{ 
              display: 'flex',
              alignItems: 'center',
              cursor: isDragging ? 'grabbing' : 'grab',
              padding: '4px',
              borderRadius: '4px',
              '&:hover': { backgroundColor: 'rgba(0,0,0,0.04)' }
            }}
            {...attributes}
            {...listeners}
          >
            <DragIndicatorIcon sx={{ fontSize: '18px', opacity: 0.6 }} />
          </Box>
          <Typography component="span" sx={{ flex: 1 }}>
            {col.name}
          </Typography>
        </Box>
      </th>
    );
  };

  // Draggable Cell Component
  const DraggableCell = ({ cellData, colId, colIndex }) => {
    const {
      setNodeRef,
      transform,
      transition,
      isDragging,
    } = useSortable({ id: colId });

    const style = {
      transform: CSS.Translate.toString(transform),
      transition,
      opacity: isDragging ? 0.5 : 1,
    };

    return (
      <td
        ref={setNodeRef}
        style={{
          padding: "20px 16px",
          fontSize: "14px",
          color: "#111827",
          verticalAlign: "top",
          lineHeight: "1.5",
          ...style,
        }}
      >
        <Box sx={{ 
          display: 'flex', 
          flexDirection: 'column',
          gap: 0.5,
          minHeight: '40px',
          justifyContent: 'flex-start'
        }}>
          {cellData}
        </Box>
      </td>
    );
  };

  return (
    <DndContext
      id={tableId}
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToHorizontalAxis]}
      onDragEnd={handleDragEnd}
    >
      <Box>
        <Box sx={{ 
          overflowX: "auto", 
          overflowY: "auto",
          maxHeight: { xs: "60vh", sm: "70vh" },
          position: "relative",
          backgroundColor: "white",
          borderRadius: "8px",
          border: "1px solid #e5e7eb",
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
          width: "100%",
          '&::-webkit-scrollbar': {
            width: '8px',
            height: '8px',
          },
          '&::-webkit-scrollbar-track': {
            backgroundColor: '#f9fafb',
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#d1d5db',
            borderRadius: '4px',
            '&:hover': {
              backgroundColor: '#9ca3af',
            },
          },
        }}>
          <table style={{ 
            width: "100%", 
            borderCollapse: "separate",
            borderSpacing: 0,
            backgroundColor: "white",
            display: "table",
            tableLayout: "auto"
          }}>
            <thead style={{
              display: "table-header-group"
            }}>
              <tr style={{ 
                backgroundColor: "#fafafa",
                borderBottom: "2px solid #e5e7eb",
                display: "table-row"
              }}>
                <SortableContext items={columnOrder} strategy={horizontalListSortingStrategy}>
                  {orderedColumns.map((col, idx) => (
                    <DraggableHeader key={col.id} col={col} colIndex={idx} />
                  ))}
                </SortableContext>
              </tr>
            </thead>
            <tbody>
              {paginatedRows.length > 0 ? (
                paginatedRows.map((row, rowIdx) => {
                  // Get row data in ordered column order
                  // Handle case-insensitive key matching and also support exact matches
                  const rowData = orderedColumns.map((col) => {
                    const colName = col.name;
                    // Try exact match first
                    if (row[colName] !== undefined) {
                      return row[colName];
                    }
                    // Try case-insensitive match
                    const rowKey = Object.keys(row).find(
                      key => key.toLowerCase() === colName.toLowerCase()
                    );
                    if (rowKey) {
                      return row[rowKey];
                    }
                    // Try with spaces removed and case-insensitive (e.g., "KYC Status" -> "kycStatus")
                    const normalizedColName = colName.replace(/\s+/g, '').toLowerCase();
                    const normalizedRowKey = Object.keys(row).find(
                      key => key.replace(/\s+/g, '').toLowerCase() === normalizedColName
                    );
                    if (normalizedRowKey) {
                      return row[normalizedRowKey];
                    }
                    // Fallback: return undefined if no match found
                    return undefined;
                  });
                  
                  return (
                    <tr 
                      key={rowIdx}
                      style={{
                        borderBottom: "1px solid #f0f0f0",
                        transition: "background-color 0.15s ease, box-shadow 0.15s ease",
                        backgroundColor: "white"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "#fafafa";
                        e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.05)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "white";
                        e.currentTarget.style.boxShadow = "none";
                      }}
                    >
                      <SortableContext items={columnOrder} strategy={horizontalListSortingStrategy}>
                        {rowData.map((cellData, colIdx) => (
                          <DraggableCell
                            key={orderedColumns[colIdx].id}
                            cellData={cellData}
                            colId={orderedColumns[colIdx].id}
                            colIndex={colIdx}
                          />
                        ))}
                      </SortableContext>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td 
                    colSpan={orderedColumns.length}
                    style={{
                      padding: "40px 16px",
                      textAlign: "center",
                      color: "#6b7280",
                      fontSize: "14px"
                    }}
                  >
                    <Typography variant="body1" color="text.secondary">
                      No data available
                    </Typography>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Box>
        
        {/* Pagination */}
        {processedRows.length > 0 && (
          <Box sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: 'center',
            mt: 2,
            pt: 2,
            px: 2,
            borderTop: '1px solid #f0f0f0',
            gap: 2,
            backgroundColor: '#fafafa',
            borderRadius: '0 0 8px 8px'
          }}>
            <Typography sx={{ fontSize: '14px', color: '#6b7280', fontWeight: 400 }}>
              Showing {page * rowsPerPage + 1} to {Math.min((page + 1) * rowsPerPage, processedRows.length)} of {processedRows.length} {props.itemName || 'items'}
            </Typography>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Button
                variant="outlined"
                size="small"
                onClick={() => handleChangePage(page - 1)}
                disabled={page === 0}
                sx={{
                  minWidth: '32px',
                  height: '32px',
                  padding: '4px 8px',
                  borderColor: '#d1d5db',
                  color: page === 0 ? '#9ca3af' : '#374151',
                  borderRadius: '6px',
                  fontSize: '14px',
                  '&:hover': {
                    borderColor: '#9ca3af',
                    backgroundColor: '#ffffff'
                  },
                  '&:disabled': {
                    borderColor: '#e5e7eb',
                    backgroundColor: '#f9fafb',
                    color: '#9ca3af'
                  }
                }}
              >
                ←
              </Button>
              
              {/* Page Numbers */}
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                let pageNum;
                if (totalPages <= 7) {
                  pageNum = i;
                } else if (page <= 3) {
                  pageNum = i;
                } else if (page >= totalPages - 4) {
                  pageNum = totalPages - 7 + i;
                } else {
                  pageNum = page - 3 + i;
                }
                
                return (
                  <Button
                    key={pageNum}
                    variant={page === pageNum ? "contained" : "outlined"}
                    size="small"
                    onClick={() => handleChangePage(pageNum)}
                    sx={{
                      minWidth: '32px',
                      height: '32px',
                      padding: '4px 8px',
                      borderColor: '#d1d5db',
                      backgroundColor: page === pageNum ? '#EE731B' : 'white',
                      color: page === pageNum ? 'white' : '#374151',
                      borderRadius: '6px',
                      fontSize: '14px',
                      fontWeight: page === pageNum ? 600 : 400,
                      '&:hover': {
                        borderColor: '#9ca3af',
                        backgroundColor: page === pageNum ? '#EE731B' : '#f9fafb'
                      }
                    }}
                  >
                    {pageNum + 1}
                  </Button>
                );
              })}
              
              <Button
                variant="outlined"
                size="small"
                onClick={() => handleChangePage(page + 1)}
                disabled={page >= totalPages - 1}
                sx={{
                  minWidth: '32px',
                  height: '32px',
                  padding: '4px 8px',
                  borderColor: '#d1d5db',
                  color: page >= totalPages - 1 ? '#9ca3af' : '#374151',
                  borderRadius: '6px',
                  fontSize: '14px',
                  '&:hover': {
                    borderColor: '#9ca3af',
                    backgroundColor: '#ffffff'
                  },
                  '&:disabled': {
                    borderColor: '#e5e7eb',
                    backgroundColor: '#f9fafb',
                    color: '#9ca3af'
                  }
                }}
              >
                →
              </Button>
            </Box>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography sx={{ fontSize: '14px', color: '#6b7280' }}>
                Show:
              </Typography>
              <FormControl size="small" sx={{ minWidth: 100 }}>
                <Select
                  value={rowsPerPage}
                  onChange={handleChangeRowsPerPage}
                  sx={{ 
                    fontSize: '14px',
                    backgroundColor: 'white',
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#d1d5db',
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#9ca3af',
                    }
                  }}
                >
                  <MenuItem value={10}>10 per page</MenuItem>
                  <MenuItem value={25}>25 per page</MenuItem>
                  <MenuItem value={50}>50 per page</MenuItem>
                  <MenuItem value={100}>100 per page</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>
        )}
      </Box>
    </DndContext>
  );
};
