import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Alert,
  Card,
  CardContent,
  Box,
  CircularProgress,
  Chip
} from '@mui/material';
import { Add, Link, Schedule } from '@mui/icons-material';
import apiService, { Log } from '../services/api';

const URLShortenerPage = () => {
  const [urls, setUrls] = useState([
    { id: 1, originalUrl: '', validityPeriod: 30, shortcode: '', loading: false }
  ]);
  const [shortenedUrls, setShortenedUrls] = useState([]);
  const [globalError, setGlobalError] = useState('');

  // URL validation function
  const isValidUrl = (string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  // Add new URL input row
  const addUrlRow = () => {
    if (urls.length < 5) {
      setUrls([...urls, { 
        id: Date.now(), 
        originalUrl: '', 
        validityPeriod: 30, 
        shortcode: '', 
        loading: false 
      }]);
      Log('URLShortenerPage.js', 'INFO', 'addUrlRow', `Added new URL row. Total rows: ${urls.length + 1}`);
    }
  };

  // Update URL data
  const updateUrl = (id, field, value) => {
    setUrls(urls.map(url => 
      url.id === id ? { ...url, [field]: value } : url
    ));
  };

  // Remove URL row
  const removeUrlRow = (id) => {
    if (urls.length > 1) {
      setUrls(urls.filter(url => url.id !== id));
      Log('URLShortenerPage.js', 'INFO', 'removeUrlRow', `Removed URL row. Remaining rows: ${urls.length - 1}`);
    }
  };

  // Validate individual URL
  const validateUrl = (url) => {
    const errors = {};
    
    if (!url.originalUrl.trim()) {
      errors.originalUrl = 'URL is required';
    } else if (!isValidUrl(url.originalUrl)) {
      errors.originalUrl = 'Please enter a valid URL';
    }
    
    if (!Number.isInteger(Number(url.validityPeriod)) || url.validityPeriod < 1) {
      errors.validityPeriod = 'Validity period must be a positive integer';
    }
    
    return errors;
  };

  // Shorten single URL
  const shortenUrl = async (urlId) => {
    const url = urls.find(u => u.id === urlId);
    const errors = validateUrl(url);
    
    if (Object.keys(errors).length > 0) {
      setGlobalError(`Validation failed for URL: ${Object.values(errors).join(', ')}`);
      Log('URLShortenerPage.js', 'WARN', 'shortenUrl', `Validation failed: ${JSON.stringify(errors)}`);
      return;
    }

    // Set loading state
    setUrls(urls.map(u => 
      u.id === urlId ? { ...u, loading: true } : u
    ));
    
    setGlobalError('');

    try {
      const urlData = {
        originalUrl: url.originalUrl,
        validityPeriod: url.validityPeriod,
        ...(url.shortcode && { preferredShortcode: url.shortcode })
      };

      const response = await apiService.createShortUrl(urlData);
      
      const expiryDate = new Date();
      expiryDate.setMinutes(expiryDate.getMinutes() + url.validityPeriod);
      
      const shortenedUrl = {
        id: urlId,
        originalUrl: url.originalUrl,
        shortUrl: `http://localhost:3000/${response.shortcode || response.code}`,
        shortcode: response.shortcode || response.code,
        expiryDate: expiryDate.toLocaleString(),
        validityPeriod: url.validityPeriod
      };

      setShortenedUrls(prev => [...prev, shortenedUrl]);
      Log('URLShortenerPage.js', 'INFO', 'shortenUrl', `URL shortened successfully: ${url.originalUrl}`);
      
    } catch (error) {
      setGlobalError(`Failed to shorten URL: ${error.response?.data?.message || error.message}`);
      Log('URLShortenerPage.js', 'ERROR', 'shortenUrl', `Shortening failed: ${error.message}`);
    } finally {
      // Remove loading state
      setUrls(urls.map(u => 
        u.id === urlId ? { ...u, loading: false } : u
      ));
    }
  };

  // Shorten all URLs
  const shortenAllUrls = async () => {
    const validUrls = urls.filter(url => {
      const errors = validateUrl(url);
      return Object.keys(errors).length === 0 && url.originalUrl.trim();
    });

    if (validUrls.length === 0) {
      setGlobalError('No valid URLs to shorten');
      Log('URLShortenerPage.js', 'WARN', 'shortenAllUrls', 'No valid URLs found');
      return;
    }

    Log('URLShortenerPage.js', 'INFO', 'shortenAllUrls', `Starting to shorten ${validUrls.length} URLs`);
    
    for (const url of validUrls) {
      await shortenUrl(url.id);
    }
  };

  return (
    <Container maxWidth="md">
      <Typography variant="h4" component="h1" gutterBottom align="center" sx={{ mb: 4 }}>
        URL Shortener
      </Typography>

      {globalError && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setGlobalError('')}>
          {globalError}
        </Alert>
      )}

      <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          Enter URLs to Shorten (Max 5)
        </Typography>
        
        {urls.map((url, index) => (
          <Card key={url.id} sx={{ mb: 2 }}>
            <CardContent>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} md={5}>
                  <TextField
                    fullWidth
                    label="Original URL"
                    value={url.originalUrl}
                    onChange={(e) => updateUrl(url.id, 'originalUrl', e.target.value)}
                    placeholder="https://example.com"
                    size="small"
                    InputProps={{
                      startAdornment: <Link sx={{ mr: 1, color: 'action.active' }} />
                    }}
                  />
                </Grid>
                
                <Grid item xs={12} md={2}>
                  <TextField
                    fullWidth
                    label="Validity (min)"
                    type="number"
                    value={url.validityPeriod}
                    onChange={(e) => updateUrl(url.id, 'validityPeriod', parseInt(e.target.value) || 30)}
                    size="small"
                    InputProps={{
                      startAdornment: <Schedule sx={{ mr: 1, color: 'action.active' }} />
                    }}
                  />
                </Grid>
                
                <Grid item xs={12} md={3}>
                  <TextField
                    fullWidth
                    label="Custom Shortcode (Optional)"
                    value={url.shortcode}
                    onChange={(e) => updateUrl(url.id, 'shortcode', e.target.value)}
                    placeholder="custom123"
                    size="small"
                  />
                </Grid>
                
                <Grid item xs={12} md={2}>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                      variant="contained"
                      size="small"
                      onClick={() => shortenUrl(url.id)}
                      disabled={url.loading}
                      sx={{ minWidth: '80px' }}
                    >
                      {url.loading ? <CircularProgress size={20} /> : 'Shorten'}
                    </Button>
                    
                    {urls.length > 1 && (
                      <Button
                        variant="outlined"
                        size="small"
                        color="error"
                        onClick={() => removeUrlRow(url.id)}
                      >
                        Remove
                      </Button>
                    )}
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        ))}

        <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'center' }}>
          {urls.length < 5 && (
            <Button
              variant="outlined"
              startIcon={<Add />}
              onClick={addUrlRow}
            >
              Add Another URL
            </Button>
          )}
          
          <Button
            variant="contained"
            size="large"
            onClick={shortenAllUrls}
            disabled={urls.some(url => url.loading)}
          >
            Shorten All URLs
          </Button>
        </Box>
      </Paper>

      {shortenedUrls.length > 0 && (
        <Paper elevation={3} sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Shortened URLs
          </Typography>
          
          {shortenedUrls.map((url) => (
            <Card key={url.id} sx={{ mb: 2 }}>
              <CardContent>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} md={5}>
                    <Typography variant="body2" color="textSecondary">Original:</Typography>
                    <Typography 
                      variant="body1" 
                      sx={{ 
                        wordBreak: 'break-all',
                        fontSize: '0.9rem'
                      }}
                    >
                      {url.originalUrl}
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={12} md={4}>
                    <Typography variant="body2" color="textSecondary">Shortened:</Typography>
                    <Typography 
                      variant="body1" 
                      color="primary"
                      sx={{ 
                        wordBreak: 'break-all',
                        fontSize: '0.9rem',
                        fontWeight: 'bold'
                      }}
                    >
                      {url.shortUrl}
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={12} md={3}>
                    <Typography variant="body2" color="textSecondary">Expires:</Typography>
                    <Chip 
                      label={url.expiryDate} 
                      size="small" 
                      color="warning"
                      sx={{ fontSize: '0.75rem' }}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          ))}
        </Paper>
      )}
    </Container>
  );
};

export default URLShortenerPage;
