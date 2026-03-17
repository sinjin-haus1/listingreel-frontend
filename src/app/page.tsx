'use client';

import { ApolloClient, InMemoryCache, ApolloProvider, gql, useQuery, useMutation } from '@apollo/client';
import { createTheme, ThemeProvider, CssBaseline, Box, AppBar, Toolbar, Typography, Container, Grid, Card, CardMedia, CardContent, Button, TextField, Dialog, DialogTitle, DialogContent, DialogActions, Chip, CircularProgress, Alert } from '@mui/material';
import { useState } from 'react';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#00E5FF' },
    secondary: { main: '#FF4081' },
    background: { default: '#0a0a0a', paper: '#141414' },
  },
  typography: {
    fontFamily: 'Inter, system-ui, sans-serif',
  },
});

const client = new ApolloClient({
  uri: 'http://localhost:4000/graphql',
  cache: new InMemoryCache(),
});

const GET_LISTINGS = gql`
  query GetListings {
    listings {
      id
      address
      city
      state
      price
      bedrooms
      bathrooms
      sqft
      images
      status
      videoUrl
      thumbnailUrl
      createdAt
    }
  }
`;

const CREATE_LISTING = gql`
  mutation CreateListing($input: CreateListingInput!) {
    createListing(input: $input) {
      id
      address
      status
    }
  }
`;

const GENERATE_VIDEO = gql`
  mutation GenerateVideo($id: ID!) {
    generateListingVideo(id: $id) {
      id
      status
      videoUrl
    }
  }
`;

function ListingsDashboard() {
  const { data, loading, refetch } = useQuery(GET_LISTINGS);
  const [createListing] = useMutation(CREATE_LISTING);
  const [generateVideo] = useMutation(GENERATE_VIDEO);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ address: '', city: '', state: '', price: '', bedrooms: '', bathrooms: '', sqft: '', images: '' });

  const handleSubmit = async () => {
    const input = {
      ...form,
      images: form.images ? form.images.split(',').map(s => s.trim()) : [],
    };
    await createListing({ variables: { input } });
    setOpen(false);
    setForm({ address: '', city: '', state: '', price: '', bedrooms: '', bathrooms: '', sqft: '', images: '' });
    refetch();
  };

  const handleGenerate = async (id: string) => {
    await generateVideo({ variables: { id } });
    refetch();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'processing': return 'warning';
      case 'failed': return 'error';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', py: 4 }}>
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
          <Box>
            <Typography variant="h4" fontWeight="bold" sx={{ background: 'linear-gradient(90deg, #00E5FF, #FF4081)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              ListingReel
            </Typography>
            <Typography variant="body2" color="text.secondary">
              AI Property Videos for Real Estate Agents
            </Typography>
          </Box>
          <Button variant="contained" size="large" onClick={() => setOpen(true)} sx={{ borderRadius: 2 }}>
            + New Listing
          </Button>
        </Box>

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Grid container spacing={3}>
            {data?.listings?.map((listing: any) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={listing.id}>
                <Card sx={{ bgcolor: 'background.paper', borderRadius: 2, overflow: 'hidden' }}>
                  <Box sx={{ position: 'relative' }}>
                    <CardMedia
                      component="img"
                      height="180"
                      image={listing.thumbnailUrl || listing.images?.[0] || 'https://via.placeholder.com/640x360?text=No+Image'}
                      alt={listing.address}
                      sx={{ objectFit: 'cover' }}
                    />
                    <Chip 
                      label={listing.status} 
                      color={getStatusColor(listing.status)} 
                      size="small"
                      sx={{ position: 'absolute', top: 8, right: 8 }}
                    />
                  </Box>
                  <CardContent>
                    <Typography variant="h6" noWrap>{listing.address}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {listing.city}, {listing.state}
                    </Typography>
                    <Typography variant="h6" color="primary" sx={{ my: 1 }}>
                      {listing.price || 'Price on request'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {listing.bedrooms} bed • {listing.bathrooms} bath • {listing.sqft} sqft
                    </Typography>
                    <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
                      {listing.status === 'pending' && (
                        <Button variant="contained" size="small" onClick={() => handleGenerate(listing.id)}>
                          Generate Video
                        </Button>
                      )}
                      {listing.status === 'completed' && listing.videoUrl && (
                        <Button variant="outlined" size="small" href={listing.videoUrl} target="_blank">
                          Download
                        </Button>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
            {data?.listings?.length === 0 && (
              <Grid size={12}>
                <Alert severity="info">No listings yet. Add your first property to generate videos!</Alert>
              </Grid>
            )}
          </Grid>
        )}

        <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Add New Listing</DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <TextField label="Address" fullWidth value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
              <Grid container spacing={2}>
                <Grid size={6}><TextField label="City" fullWidth value={form.city} onChange={e => setForm({...form, city: e.target.value})} /></Grid>
                <Grid size={6}><TextField label="State" fullWidth value={form.state} onChange={e => setForm({...form, state: e.target.value})} /></Grid>
              </Grid>
              <TextField label="Price" fullWidth value={form.price} onChange={e => setForm({...form, price: e.target.value})} />
              <Grid container spacing={2}>
                <Grid size={4}><TextField label="Beds" fullWidth value={form.bedrooms} onChange={e => setForm({...form, bedrooms: e.target.value})} /></Grid>
                <Grid size={4}><TextField label="Baths" fullWidth value={form.bathrooms} onChange={e => setForm({...form, bathrooms: e.target.value})} /></Grid>
                <Grid size={4}><TextField label="Sqft" fullWidth value={form.sqft} onChange={e => setForm({...form, sqft: e.target.value})} /></Grid>
              </Grid>
              <TextField label="Image URLs (comma separated)" fullWidth value={form.images} onChange={e => setForm({...form, images: e.target.value})} helperText="Paste URLs of property images" />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleSubmit}>Create Listing</Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
}

export default function Home() {
  return (
    <ApolloProvider client={client}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <ListingsDashboard />
      </ThemeProvider>
    </ApolloProvider>
  );
}
