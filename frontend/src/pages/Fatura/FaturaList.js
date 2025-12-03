import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Chip,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  CircularProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Visibility as VisibilityIcon,
} from '@mui/icons-material';
import { faturaAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDate, getFaturaTipColor, getFaturaDurumColor, debounce } from '../../utils/helpers';

const FaturaList = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, hasPermission } = useAuth();
  const [faturaList, setFaturaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [totalCount, setTotalCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [tipFilter, setTipFilter] = useState('');
  const [durumFilter, setDurumFilter] = useState('');

  useEffect(() => {
    loadFaturaList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, rowsPerPage, tipFilter, durumFilter, searchTerm, location.key]);

  const loadFaturaList = async () => {
    setLoading(true);
    try {
      const params = {
        page: page + 1,
        per_page: rowsPerPage,
      };
      
      if (searchTerm) params.search = searchTerm;
      if (tipFilter) params.tip = tipFilter;
      if (durumFilter) params.durum = durumFilter;

      const response = await faturaAPI.getAll(user.sirket_id, params);
      setFaturaList(response.data.faturalar || []);
      setTotalCount(response.data.total || 0);
    } catch (error) {
      console.error('Fatura listesi yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = debounce((value) => {
    setSearchTerm(value);
    setPage(0);
  }, 500);

  const handleDelete = async (id) => {
    if (!window.confirm('Bu faturayı silmek istediğinizden emin misiniz?')) {
      return;
    }

    try {
      await faturaAPI.delete(user.sirket_id, id);
      loadFaturaList();
    } catch (error) {
      console.error('Fatura silinemedi:', error);
      alert('Fatura silinemedi: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">
          Faturalar
        </Typography>
        {hasPermission('fatura', 'yazma') && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/fatura/yeni')}
          >
            Yeni Fatura
          </Button>
        )}
      </Box>

      {/* Filtreler */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Box display="flex" gap={2}>
          <TextField
            placeholder="Fatura ara..."
            size="small"
            sx={{ flexGrow: 1 }}
            onChange={(e) => handleSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Tip</InputLabel>
            <Select
              value={tipFilter}
              label="Tip"
              onChange={(e) => {
                setTipFilter(e.target.value);
                setPage(0);
              }}
            >
              <MenuItem value="">Tümü</MenuItem>
              <MenuItem value="Satış">Satış</MenuItem>
              <MenuItem value="Alış">Alış</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Durum</InputLabel>
            <Select
              value={durumFilter}
              label="Durum"
              onChange={(e) => {
                setDurumFilter(e.target.value);
                setPage(0);
              }}
            >
              <MenuItem value="">Tümü</MenuItem>
              <MenuItem value="Beklemede">Beklemede</MenuItem>
              <MenuItem value="Ödendi">Ödendi</MenuItem>
              <MenuItem value="Kısmi Ödendi">Kısmi Ödendi</MenuItem>
              <MenuItem value="İptal">İptal</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Paper>

      {/* Tablo */}
      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Fatura No</TableCell>
                <TableCell>Tip</TableCell>
                <TableCell>Cari</TableCell>
                <TableCell>Tarih</TableCell>
                <TableCell>Vade</TableCell>
                <TableCell align="right">Toplam</TableCell>
                <TableCell>Durum</TableCell>
                <TableCell align="center">İşlemler</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : faturaList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    Henüz fatura kaydı bulunmuyor
                  </TableCell>
                </TableRow>
              ) : (
                faturaList.map((fatura) => (
                  <TableRow key={fatura.fatura_id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {fatura.fatura_no}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={fatura.tip}
                        color={getFaturaTipColor(fatura.tip)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{fatura.cari_ad || '-'}</TableCell>
                    <TableCell>{formatDate(fatura.tarih)}</TableCell>
                    <TableCell>{formatDate(fatura.vade_tarihi)}</TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight="medium">
                        {formatCurrency(fatura.genel_toplam || 0)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={fatura.durum}
                        color={getFaturaDurumColor(fatura.durum)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        onClick={() => navigate(`/fatura/${fatura.fatura_id}`)}
                        title="Görüntüle"
                      >
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                      {hasPermission('fatura', 'guncelleme') && fatura.durum !== 'Ödendi' && (
                        <IconButton
                          size="small"
                          onClick={() => navigate(`/fatura/${fatura.fatura_id}`)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      )}
                      {hasPermission('fatura', 'silme') && fatura.durum !== 'Ödendi' && (
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(fatura.fatura_id)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={totalCount}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          rowsPerPageOptions={[10, 25, 50, 100]}
          labelRowsPerPage="Sayfa başına:"
        />
      </Paper>
    </Box>
  );
};

export default FaturaList;
