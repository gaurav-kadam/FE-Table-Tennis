// theme/tokens.ts

export const tokens = {
  colors: {
    primary: '#5B8CFF',
    secondary: '#EEF3FA',
    accent: '#37D6C2',
    success: '#21C58B',
    black:'#000000',

    background: '#EAF0F7',
    surface: '#F8FBFF',
    transparent: 'transparent',
     surfacePressed: 'rgba(91, 140, 255, 0.08)',
    glass: 'rgba(248, 251, 255, 0.72)',
    glassStrong: 'rgba(248, 251, 255, 0.90)',
    glassBorder: 'rgba(255, 255, 255, 0.82)',
    shadow: '#17345F',
    gradientStart: '#0E1B36',
    gradientEnd: '#173B5C',
    tableHeader: 'rgba(238, 243, 250, 0.88)',
    tableRowHover: 'rgba(91, 140, 255, 0.06)',
    
    textPrimary: '#11213A',
    textSecondary: '#66758D',
    textLight: '#FFFFFF',

    border: 'rgba(104, 126, 157, 0.22)',
    error: '#E55765',
    overlay: 'rgba(8, 18, 36, 0.68)',

    login: {
      background: '#001018',
      overlay: 'rgba(0, 10, 16, 0.52)',
      formBackground: 'rgba(0, 20, 30, 0.16)',
      formBorder: 'rgba(255, 255, 255, 0.42)',
      inputBackground: 'rgba(255, 255, 255, 0.10)',
      inputBorder: 'rgba(255, 255, 255, 0.28)',
      mutedText: 'rgba(255, 255, 255, 0.62)',
      placeholder: 'rgba(255, 255, 255, 0.48)',
      icon: 'rgba(255, 255, 255, 0.58)',
      security: 'rgba(255, 255, 255, 0.38)',
      error: '#FFB4AB',
      button: '#5B8CFF',
    },

    teams: {
      whiteTeam: '#FFFFFF',
      blueTeam: '#1D4ED8',
    },

   
    actions: {
      saveBg: '#DCFCE7',
      saveText: '#15803D',
      deleteBg: '#FEF2F2',
      exportBg: '#16A34A',
      disabledBg: '#94A3B8',
    },

    matchScreen: {
      background: '#121212',
      headerColor: '#0F172A',
      shade1: '#f7e11e', 
      PlayerColumn: '#6892f5',
      sidePanel: '#9caacc',
      sidePanel1: '#b1b1b1',
      region4: '#66c7fe',
      courtColor: {
        region1: '#595bec',
        region2: '#595bec',
        region3: '#e84837',
      },

      mobileTimer: {
  background: '#121212',
  cardBackground: '#1e1e1e',
  border: '#2a2a2a',
  textPrimary: '#f1f5f9',
  textSecondary: '#94a3b8',
  headerBackground: '#252525',
  whiteTeam: '#93c5fd',
  blueTeam: '#fbbf24',
},
     
     
     scoreboard: {
        border: '#000000',
        bg: '#F8FAFC',
        headerBg: '#F8FAFC',
        headerText: '#000000',
        text: '#000000',
        team: '#000000',
        teamA: '#000000',
        teamB: '#000000',
        
      }
    }
  },

  typography: {
    fontFamily: 'System',
    h3: 18,
    body: 16,
    small: 14,
    weightMedium: '600' as const,
    weightBold: '700' as const,
    weightExtraBold: '700' as const,
    weightBlack: '700' as const,

    sizes: {
      h1: 28,
      h2: 21,
      h3: 18,
      body: 15,
      
      scoreHUD: 28,         // Large scores in HUD center
      playerNumber: 15,
      small: 14,
      tableText: 13,        
      badge: 12,
      cooldownTimer: 12,
      inputMini: 11,        
      caption: 12,
      miniLabel: 10,        // Mini sub labels like HOME/AWAY/Scoreboard
      tableCell: 9,  
      dotsize : 9,       // Scoreboard grid dimensions
    },
    
     letterSpacing: {
      hairline: 0.2,
      normal: 0,
      tight: -0.3,
      wide: 0.8,
    },

    weights: {
      regular: '400',
      medium: '600',
      bold: '700',
      heavy: '700',
    },
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },

  radius: {
    xs: 4,
    sm: 6,
    md: 10,
    lg: 16,
    xl:22,
    round: 9999,
  },
  borderRadius:{
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 22,

  },

  layout: {
    sidePanelWidth: 100,
    actionButtonWidth: 85,
    actionButtonHeight: 50,
    dividerHeight: 1,
     borderWidth: 1,
    flexFull: 1,
    elevationMultiplier: 2.5,

    
     managementTable: {
      actionsColumnWidth: 190,
      userActionsColumnWidth: 120,
      defaultRowsPerPage: 10,
      pageSizeOptions: [10, 20, 30, 40, 50],
      expandedWidth: '107%' as const,
      matchWidth: '105%' as const,
      containerRadius: 18,
      headerMinHeight: 52,
      rowMinHeight: 52,
      emptyStatePadding: 64,
      outerPaddingHorizontal: 24,
      outerPaddingTop: 16,
      cellPaddingHorizontal: 8,
    },

    
    button: {
      smallPaddingVertical: 8,
      smallPaddingHorizontal: 12,
      mediumPaddingVertical: 12,
      mediumPaddingHorizontal: 18,
      largePaddingVertical: 16,
      largePaddingHorizontal: 22,
      smallIconSize: 16,
      mediumIconSize: 18,
      largeIconSize: 22,
      smallMinHeight: 36,
      mediumMinHeight: 44,
      largeMinHeight: 52,
      contentGap: 8,
      activeOpacity: 0.8,
      disabledOpacity: 0.5,
    },
 shell: {
      headerHeight: 68,
      footerHeight: 38,
      sidebarWidth: 224,
      sidebarIconSize: 46,
      logoWidth: 100,
      logoHeight: 35,
      dropdownOffsetTop: 45,
      dropdownWidth: 235,
      zIndexHeader: 1000,
      zIndexDropdown: 1010,
      sidebarPaddingHorizontal: 10,
      sidebarPaddingTop: 16,
      sidebarRadius: 24,
      sidebarMenuGap: 6,
      sidebarMenuPaddingBottom: 10,
      sidebarButtonRadius: 14,
      sidebarBottomGap: 12,
      sidebarBottomPaddingTop: 14,
      sidebarBottomPaddingBottom: 16,
      navIconSize: 20,
      logoutIconSize: 21,
      mobileTabHeight: 55,
      mobileTabIconSize: 30,
      mobileTabLabelSize: 10,
      mobileTabLabelLineHeight: 12,
    },
     form: {
      maxContentWidth: 1180,
      minFieldWidth: 260,
      controlMinHeight: 52,
      sectionRadius: 12,
      sectionHeaderMinHeight: 48,
      sectionPaddingDesktop: 24,
      sectionPaddingMobile: 16,
      pagePaddingDesktop: 24,
      pagePaddingMobile: 12,
      headerPaddingVertical: 16,
      footerPaddingVertical: 12,
      menuMaxHeight: 320,
      uploadMinHeight: 96,
      helperMinHeight: 18,
    },

    
    breakpoints: {
      tablet: 768,
    },
    tournamentDialog: {
      desktopWidth: 560,
      mobileWidth: '92%' as const,
      maxWidth: '96%' as const,
      scrollHeight: 420,
    },
    tournamentDetailsModal: {
      width: '92%' as const,
      maxWidth: 520,
      scrollHeight: 400,
      detailWidth: '48%' as const,
    },
    tournamentDetailsPage: {
      detailMinWidth: 220,
    },
    filterSearch: {
      searchBasis: 220,
      searchMaxWidth: 320,
    },
    notificationModal: {
      width: '90%' as const,
      maxWidth: 380,
      iconSize: 64,
    },
    login: {
      formMaxWidth: 440,
      fieldsMaxWidth: 410,
      inputHeight: 50,
      inputContentHeight: 48,
      buttonMinWidth: 100,
      buttonHeight: 48,
      blurRadius: 12,
    },
    userModal: {
      deleteMaxWidth: 400,
      formMaxWidth: 500,
      formMaxHeight: '80%' as const,
      profileWidth: '90%' as const,
      profileMaxWidth: 396,
    },

    // Match Screen Header 
    header: {
      height: 90,
      actionBlockWidth: 160,
      actionBtnHeight: 38,
      actionGap: 6,
      hudContainerHeight: 64,
      hudTimeMinWidth: 70,
      hudTimeFontSize: 13,
      hudCenterGap: 4,
      scoreboardWidth: 155,
      scoreboardRowHeight: 19,
      scoreboardHeaderWidth: 52,
    },

    popupCard: {
      width: 315,
      subActionHeight: 36,
      confirmButtonHeight: 38,
      borderWidth: 1,
      selectedBorderWidth: 1.5,
      disabledOpacity: 0.4,
    },

    playerBadge: {
      containerWidth: 48,  
      buttonSize: 37,      
      stackRowGap: 3,      
      cooldownSpacing: 1,  
      activeOpacity: 1,
      disabledOpacity: 0.75,
    },

    logModal: {
      containerMaxWidth: 920,
      containerHeight: 530,
      headerHeight: 68,
      tableHeaderHeight: 46,
      rowHeight: 56,
      inputHeight: 36,
      actionBtnMinWidth: 70,
      exportBtnMinWidth: 130,
      exportBtnPaddingOffset: 4,
    }
    
  },

  shadow: {
    light: {
      elevation: 2,
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.2,
      shadowRadius: 1.41,
    },
    medium: {
      elevation: 4,
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.23,
      shadowRadius: 2.62,
    },
  },
};
