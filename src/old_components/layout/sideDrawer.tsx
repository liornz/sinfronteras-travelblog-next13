'use client';

import * as React from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import CssBaseline from '@mui/material/CssBaseline';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import MenuIcon from '@mui/icons-material/Menu';
import HomeIcon from '@mui/icons-material/Home';
import StorefrontIcon from '@mui/icons-material/Storefront';
import PlaceIcon from '@mui/icons-material/Place';
import ExploreIcon from '@mui/icons-material/Explore';
import ContactMailIcon from '@mui/icons-material/ContactMail';
import LanguageIcon from '@mui/icons-material/Language';
import Toolbar from '@mui/material/Toolbar';
import Logo from './logo';
import Link from 'next/link';
import { useTranslation } from '../../app/i18n/client';
import { usePathname } from 'next/navigation';

interface Props {
  children: React.ReactNode;
  drawerWidth: number;
  countriesData: { name: string; slug: string }[];
  lng: string;
}

export default function SideDrawer(props: Props) {
  const { children, countriesData, drawerWidth, lng } = props;
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const { t } = useTranslation(lng, 'nav');
  const pathname = usePathname();

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const mainIcon = (text: string) => {
    switch (text) {
      case 'Home':
        return <HomeIcon />;
      case 'Destinations':
        return <PlaceIcon />;
      case 'Shop':
        return <StorefrontIcon />;
      case 'Contact':
        return <ContactMailIcon />;
      default:
        return null;
    }
  };

  const drawer = (
    <div>
      <Toolbar />
      <Divider />
      <List>
        {['Home', 'Destinations', 'Shop', 'Contact'].map((text) => (
          <ListItem key={text} disablePadding>
            <Link href={text === 'Home' ? '/' : `/${text.toLowerCase()}`}>
              <ListItemButton>
                <ListItemIcon>{mainIcon(text)}</ListItemIcon>
                <ListItemText primary={t(text.toLowerCase())} />
              </ListItemButton>
            </Link>
          </ListItem>
        ))}
      </List>
      <Divider />
      <List>
        {countriesData.map(({ name, slug }) => (
          <ListItem key={name} disablePadding>
            <Link href={`/destinations/${slug.toLowerCase()}`}>
              <ListItemButton>
                <ListItemIcon>
                  <ExploreIcon />
                </ListItemIcon>
                <ListItemText primary={name[0].toUpperCase() + name.slice(1)} />
              </ListItemButton>
            </Link>
          </ListItem>
        ))}
        <Divider />
        <ListItem disablePadding>
          <Link href={lng === 'en' ? pathname.replace('/en', '/es') : pathname.replace('/es', '/en')} style={{ display: 'flex', alignItems: 'center', width: '100%', padding: '8px 16px', textDecoration: 'none', color: 'inherit' }}>
            <ListItemIcon>
              <LanguageIcon />
            </ListItemIcon>
            {lng === 'en' ? 'ESP' : 'ENG'}
          </Link>
        </ListItem>
      </List>
    </div>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          backgroundColor: 'black',
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Logo />
        </Toolbar>
      </AppBar>
      <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }} aria-label="mailbox folders">
        {/* The implementation can be swapped with js to avoid SEO duplication of links. */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{
            keepMounted: true, // Better open performance on mobile.
          }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
            // MUI 9 narrowed the icon column to 36px; keep the 56px the menu was designed with.
            '& .MuiListItemIcon-root': { minWidth: 56 },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
            // MUI 9 narrowed the icon column to 36px; keep the 56px the menu was designed with.
            '& .MuiListItemIcon-root': { minWidth: 56 },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>
      <Box component="main" sx={{ flexGrow: 1, pt: 7, width: { md: `calc(100% - ${drawerWidth}px)` } }}>
        {children}
      </Box>
    </Box>
  );
}
