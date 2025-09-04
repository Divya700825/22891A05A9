import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  CircularProgress,
  Button,
  Alert
} from '@mui/material';
import { Home as HomeIcon, Link as LinkIcon } from '@mui/icons-material';

const RedirectionHandler = () => {
  const { shortCode } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [originalUrl, setOriginalUrl] = useState('');

  useEffect(() => {
    const handleRedirection = async () => {
      try {
        // Get URL mappings from localStorage
        const stored = JSON.parse(localStorage.getItem('urlMappings') || '{}');
        const targetUrl = stored[shortCode];

        if (targetUrl) {
          setOriginalUrl(targetUrl);
          // Redirect after a short delay to show the redirect page
          setTimeout(() => {
            window.location.href = targetUrl;
          }, 2000);
        } else {
          setError('Short URL not found. It may have expired or been deleted.');
        }
      } catch (err) {
        setError('An error occurred while processing the redirect.');
      } finally {
        setLoading(false);
      }
    };

    if (shortCode) {
      handleRedirection();
    }
  }, [shortCode]);

  const handleGoHome = () => {
    window.location.href = '/';
  };

  const handleManualRedirect = () => {
    if (originalUrl) {
      window.location.href = originalUrl;
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '60vh'
        }}
      >
        <Paper elevation={3} sx={{ p: 4, textAlign: 'center', maxWidth: 500 }}>
          <CircularProgress size={60} sx={{ mb: 3 }} />
          <Typography variant="h5" gutterBottom>
            Redirecting...
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Please wait while we redirect you to your destination.
          </Typography>
        </Paper>
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '60vh'
        }}
      >
        <Paper elevation={3} sx={{ p: 4, textAlign: 'center', maxWidth: 500 }}>
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
          <Typography variant="h5" gutterBottom>
            URL Not Found
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            The short URL you're looking for doesn't exist or may have been removed.
          </Typography>
          <Button
            variant="contained"
            startIcon={<HomeIcon />}
            onClick={handleGoHome}
            size="large"
          >
            Go to Home
          </Button>
        </Paper>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '60vh'
      }}
    >
      <Paper elevation={3} sx={{ p: 4, textAlign: 'center', maxWidth: 600 }}>
        <LinkIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
        <Typography variant="h5" gutterBottom>
          Redirecting to:
        </Typography>
        <Typography 
          variant="body1" 
          sx={{ 
            mb: 3, 
            wordBreak: 'break-all',
            bgcolor: 'grey.100',
            p: 2,
            borderRadius: 1
          }}
        >
          {originalUrl}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          You will be automatically redirected in a moment. If not, click the button below.
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
          <Button
            variant="contained"
            onClick={handleManualRedirect}
            size="large"
          >
            Go Now
          </Button>
          <Button
            variant="outlined"
            startIcon={<HomeIcon />}
            onClick={handleGoHome}
            size="large"
          >
            Home
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default RedirectionHandler;