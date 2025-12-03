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
} from '@mui/icons-material';
import { cariAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSnackbar } from '../../context/SnackbarContext';
import ConfirmDialog from '../../components/ConfirmDialog';
import { formatCurrency, getCariTipColor, debounce } from '../../utils/helpers';

const CariList = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, hasPermission } = useAuth();
  const { showSnackbar } = useSnackbar();
  const [cariList, setCariList] = useState([]);
  const [confirmDialog, setConfirmDialog] = useState({ open: false, id: null });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [totalCount, setTotalCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [tipFilter, setTipFilter] = useState('');

  useEffect(() => {
    loadCariList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, rowsPerPage, tipFilter, searchTerm, location.key]);

  const loadCariList = async () => {
    setLoading(true);
    try {
      const params = {
        page: page + 1,
        per_page: rowsPerPage,
      };
      
      if (searchTerm) params.search = searchTerm;
      if (tipFilter) params.tip = tipFilter;

      const response = await cariAPI.getAll(user.sirket_id, params);
      setCariList(response.data.cariler || []);
      setTotalCount(response.data.total || 0);
    } catch (error) {
      console.error('Cari listesi yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = debounce((value) => {
    setSearchTerm(value);
    setPage(0);
  }, 500);

  const handleDeleteClick = (id) => {
    setConfirmDialog({ open: true, id });
  };

  const handleDeleteConfirm = async () => {
    try {
      await cariAPI.delete(user.sirket_id, confirmDialog.id);
      showSnackbar('Cari hesap başarıyla silindi', 'success');
      loadCariList();
    } catch (error) {
      console.error('Cari silinemedi:', error);
      showSnackbar(error.response?.data?.error || 'Cari hesap silinemedi', 'error');
    }
    setConfirmDialog({ open: false, id: null });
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
          Cari Hesaplar
        </Typography>
        {hasPermission('cari', 'yazma') && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/cari/yeni')}
          >
            Yeni Cari
          </Button>
        )}
      </Box>

      {/* Filtreler */}
      <Paper sx={{ p: 2, mb: 2 }}>
        <Box display="flex" gap={2}>
          <TextField
            placeholder="Cari ara..."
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
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Cari Tipi</InputLabel>
            <Select
              value={tipFilter}
              label="Cari Tipi"
              onChange={(e) => {
                setTipFilter(e.target.value);
                setPage(0);
              }}
            >
              <MenuItem value="">Tümü</MenuItem>
              <MenuItem value="Müşteri">Müşteri</MenuItem>
              <MenuItem value="Tedarikçi">Tedarikçi</MenuItem>
              <MenuItem value="Her ikisi">Her ikisi</MenuItem>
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
                <TableCell>Ünvan</TableCell>
                <TableCell>Tip</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Telefon</TableCell>
                <TableCell align="right">Bakiye</TableCell>
                <TableCell align="center">İşlemler</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : cariList.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    Henüz cari kaydı bulunmuyor
                  </TableCell>
                </TableRow>
              ) : (
                cariList.map((cari) => (
                  <TableRow key={cari.cari_id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {cari.ad}
                      </Typography>
                      {cari.vergi_no && (
                        <Typography variant="caption" color="textSecondary">
                          VKN: {cari.vergi_no}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={cari.tip}
                        color={getCariTipColor(cari.tip)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{cari.email || '-'}</TableCell>
                    <TableCell>{cari.telefon || '-'}</TableCell>
                    <TableCell align="right">
                      <Typography
                        variant="body2"
                        color={cari.bakiye > 0 ? 'success.main' : cari.bakiye < 0 ? 'error.main' : 'inherit'}
                        fontWeight="medium"
                      >
                        {formatCurrency(cari.bakiye || 0)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      {hasPermission('cari', 'guncelleme') && (
                        <IconButton
                          size="small"
                          onClick={() => navigate(`/cari/${cari.cari_id}`)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                      )}
                      {hasPermission('cari', 'silme') && (
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDeleteClick(cari.cari_id)}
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

      <ConfirmDialog
        open={confirmDialog.open}
        title="Cari Hesabı Sil"
        message="Bu cari hesabı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz."
        onConfirm={handleDeleteConfirm}
        onCancel={() => setConfirmDialog({ open: false, id: null })}
      />
    </Box>
  );
};

export default CariList;
