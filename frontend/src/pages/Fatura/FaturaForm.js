import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Autocomplete,
  CircularProgress,
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Add as AddIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';
import { faturaAPI, cariAPI, urunAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, KDV_ORANLARI } from '../../utils/helpers';

const FaturaForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [cariList, setCariList] = useState([]);
  const [urunList, setUrunList] = useState([]);

  const [fatura, setFatura] = useState({
    fatura_no: '',
    tip: 'Satış',
    cari_id: null,
    tarih: new Date().toISOString().split('T')[0],
    vade_tarihi: new Date().toISOString().split('T')[0],
    durum: 'Beklemede',
    aciklama: '',
  });

  const [kalemler, setKalemler] = useState([]);

  useEffect(() => {
    loadCariList();
    loadUrunList();
    if (id) {
      loadFatura();
    } else {
      // Yeni fatura için otomatik fatura no oluştur
      generateFaturaNo();
    }
  }, [id]);

  const loadCariList = async () => {
    try {
      const response = await cariAPI.getAll(user.sirket_id, { per_page: 1000 });
      setCariList(response.data.cariler || []);
    } catch (error) {
      console.error('Cari listesi yüklenemedi:', error);
    }
  };

  const loadUrunList = async () => {
    try {
      const response = await urunAPI.getAll(user.sirket_id, { per_page: 1000 });
      setUrunList(response.data.urunler || []);
    } catch (error) {
      console.error('Ürün listesi yüklenemedi:', error);
    }
  };

  const loadFatura = async () => {
    setLoading(true);
    try {
      const response = await faturaAPI.getById(user.sirket_id, id);
      const faturaData = response.data;
      setFatura({
        fatura_no: faturaData.fatura_no,
        tip: faturaData.tip,
        cari_id: faturaData.cari_id,
        tarih: faturaData.tarih?.split('T')[0] || '',
        vade_tarihi: faturaData.vade_tarihi?.split('T')[0] || '',
        durum: faturaData.durum,
        aciklama: faturaData.aciklama || '',
      });
      setKalemler(faturaData.kalemler || []);
    } catch (error) {
      console.error('Fatura yüklenemedi:', error);
      alert('Fatura yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const generateFaturaNo = async () => {
    try {
      const response = await faturaAPI.generateFaturaNo(user.sirket_id);
      setFatura(prev => ({ ...prev, fatura_no: response.data.fatura_no }));
    } catch (error) {
      console.error('Fatura no oluşturulamadı:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFatura(prev => ({ ...prev, [name]: value }));
  };

  const addKalem = () => {
    setKalemler([...kalemler, {
      urun_id: null,
      aciklama: '',
      miktar: 1,
      birim_fiyat: 0,
      kdv_orani: 20,
      kdv_tutari: 0,
      toplam: 0,
    }]);
  };

  const removeKalem = (index) => {
    setKalemler(kalemler.filter((_, i) => i !== index));
  };

  const handleKalemChange = (index, field, value) => {
    const newKalemler = [...kalemler];
    newKalemler[index][field] = value;

    // Ürün seçildiğinde bilgileri otomatik doldur
    if (field === 'urun_id' && value) {
      const urun = urunList.find(u => u.urun_id === value);
      if (urun) {
        newKalemler[index].aciklama = urun.ad;
        newKalemler[index].birim_fiyat = urun.birim_fiyat || 0;
        newKalemler[index].kdv_orani = urun.kdv_orani || 20;
      }
    }

    // Hesaplamalar
    const miktar = parseFloat(newKalemler[index].miktar) || 0;
    const birimFiyat = parseFloat(newKalemler[index].birim_fiyat) || 0;
    const kdvOrani = parseFloat(newKalemler[index].kdv_orani) || 0;
    
    const araToplam = miktar * birimFiyat;
    const kdvTutari = araToplam * (kdvOrani / 100);
    
    newKalemler[index].kdv_tutari = kdvTutari;
    newKalemler[index].toplam = araToplam + kdvTutari;

    setKalemler(newKalemler);
  };

  const calculateTotals = () => {
    const araToplam = kalemler.reduce((sum, k) => sum + (k.miktar * k.birim_fiyat), 0);
    const kdvToplam = kalemler.reduce((sum, k) => sum + k.kdv_tutari, 0);
    const genelToplam = kalemler.reduce((sum, k) => sum + k.toplam, 0);
    
    return { araToplam, kdvToplam, genelToplam };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!fatura.cari_id) {
      alert('Lütfen bir cari seçin');
      return;
    }

    if (kalemler.length === 0) {
      alert('Lütfen en az bir kalem ekleyin');
      return;
    }

    setLoading(true);
    try {
      const { araToplam, kdvToplam, genelToplam } = calculateTotals();
      
      const faturaData = {
        ...fatura,
        ara_toplam: araToplam,
        kdv_toplam: kdvToplam,
        genel_toplam: genelToplam,
        kalemler: kalemler.map(k => ({
          urun_id: k.urun_id,
          aciklama: k.aciklama,
          miktar: k.miktar,
          birim_fiyat: k.birim_fiyat,
          kdv_orani: k.kdv_orani,
          kdv_tutari: k.kdv_tutari,
          toplam: k.toplam,
        })),
      };

      if (id) {
        await faturaAPI.update(user.sirket_id, id, faturaData);
      } else {
        await faturaAPI.create(user.sirket_id, faturaData);
      }

      navigate('/fatura');
    } catch (error) {
      console.error('Fatura kaydedilemedi:', error);
      alert('Fatura kaydedilemedi: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  if (loading && id) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  const { araToplam, kdvToplam, genelToplam } = calculateTotals();

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        {id ? 'Fatura Düzenle' : 'Yeni Fatura'}
      </Typography>

      <form onSubmit={handleSubmit}>
        <Paper sx={{ p: 3, mb: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="Fatura No"
                name="fatura_no"
                value={fatura.fatura_no}
                onChange={handleInputChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                select
                label="Tip"
                name="tip"
                value={fatura.tip}
                onChange={handleInputChange}
                required
              >
                <MenuItem value="Satış">Satış</MenuItem>
                <MenuItem value="Alış">Alış</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                type="date"
                label="Tarih"
                name="tarih"
                value={fatura.tarih}
                onChange={handleInputChange}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                type="date"
                label="Vade Tarihi"
                name="vade_tarihi"
                value={fatura.vade_tarihi}
                onChange={handleInputChange}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Autocomplete
                options={cariList}
                getOptionLabel={(option) => `${option.unvan} (${option.tip})`}
                value={cariList.find(c => c.cari_id === fatura.cari_id) || null}
                onChange={(e, newValue) => {
                  setFatura(prev => ({ ...prev, cari_id: newValue?.cari_id || null }));
                }}
                renderInput={(params) => (
                  <TextField {...params} label="Cari Hesap" required />
                )}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                select
                label="Durum"
                name="durum"
                value={fatura.durum}
                onChange={handleInputChange}
              >
                <MenuItem value="Beklemede">Beklemede</MenuItem>
                <MenuItem value="Ödendi">Ödendi</MenuItem>
                <MenuItem value="Kısmi Ödendi">Kısmi Ödendi</MenuItem>
                <MenuItem value="İptal">İptal</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Açıklama"
                name="aciklama"
                value={fatura.aciklama}
                onChange={handleInputChange}
              />
            </Grid>
          </Grid>
        </Paper>

        {/* Fatura Kalemleri */}
        <Paper sx={{ p: 2, mb: 2 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6">Fatura Kalemleri</Typography>
            <Button
              variant="outlined"
              size="small"
              startIcon={<AddIcon />}
              onClick={addKalem}
            >
              Kalem Ekle
            </Button>
          </Box>

          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell width="25%">Ürün</TableCell>
                  <TableCell width="25%">Açıklama</TableCell>
                  <TableCell width="10%" align="right">Miktar</TableCell>
                  <TableCell width="12%" align="right">Birim Fiyat</TableCell>
                  <TableCell width="8%">KDV %</TableCell>
                  <TableCell width="12%" align="right">Toplam</TableCell>
                  <TableCell width="8%" align="center">İşlem</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {kalemler.map((kalem, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Autocomplete
                        size="small"
                        options={urunList}
                        getOptionLabel={(option) => option.ad}
                        value={urunList.find(u => u.urun_id === kalem.urun_id) || null}
                        onChange={(e, newValue) => {
                          handleKalemChange(index, 'urun_id', newValue?.urun_id || null);
                        }}
                        renderInput={(params) => (
                          <TextField {...params} variant="standard" />
                        )}
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        fullWidth
                        size="small"
                        variant="standard"
                        value={kalem.aciklama}
                        onChange={(e) => handleKalemChange(index, 'aciklama', e.target.value)}
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        fullWidth
                        size="small"
                        variant="standard"
                        type="number"
                        inputProps={{ step: 0.01, min: 0 }}
                        value={kalem.miktar}
                        onChange={(e) => handleKalemChange(index, 'miktar', e.target.value)}
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        fullWidth
                        size="small"
                        variant="standard"
                        type="number"
                        inputProps={{ step: 0.01, min: 0 }}
                        value={kalem.birim_fiyat}
                        onChange={(e) => handleKalemChange(index, 'birim_fiyat', e.target.value)}
                      />
                    </TableCell>
                    <TableCell>
                      <TextField
                        fullWidth
                        select
                        size="small"
                        variant="standard"
                        value={kalem.kdv_orani}
                        onChange={(e) => handleKalemChange(index, 'kdv_orani', e.target.value)}
                      >
                        {KDV_ORANLARI.map(oran => (
                          <MenuItem key={oran} value={oran}>{oran}%</MenuItem>
                        ))}
                      </TextField>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight="medium">
                        {formatCurrency(kalem.toplam)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => removeKalem(index)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {kalemler.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      <Typography color="text.secondary">
                        Henüz kalem eklenmedi. "Kalem Ekle" butonuna tıklayın.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Toplamlar */}
          {kalemler.length > 0 && (
            <Box mt={2} display="flex" justifyContent="flex-end">
              <Box width="300px">
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography>Ara Toplam:</Typography>
                  <Typography fontWeight="medium">{formatCurrency(araToplam)}</Typography>
                </Box>
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography>KDV Toplam:</Typography>
                  <Typography fontWeight="medium">{formatCurrency(kdvToplam)}</Typography>
                </Box>
                <Box display="flex" justifyContent="space-between" pt={1} borderTop={1} borderColor="divider">
                  <Typography variant="h6">Genel Toplam:</Typography>
                  <Typography variant="h6" color="primary">{formatCurrency(genelToplam)}</Typography>
                </Box>
              </Box>
            </Box>
          )}
        </Paper>

        {/* Form Butonları */}
        <Box display="flex" gap={2}>
          <Button
            variant="contained"
            type="submit"
            startIcon={<SaveIcon />}
            disabled={loading}
          >
            {loading ? 'Kaydediliyor...' : 'Kaydet'}
          </Button>
          <Button
            variant="outlined"
            startIcon={<CancelIcon />}
            onClick={() => navigate('/fatura')}
            disabled={loading}
          >
            İptal
          </Button>
        </Box>
      </form>
    </Box>
  );
};

export default FaturaForm;
