-- Contenido inicial de la base. Lo genera tests/db/initial.test.ts con los datos del proyecto (npm run test:db -- -u).
select public.save_changes($yak$[
 {
  "table": "levels",
  "op": "insert",
  "row": {
   "id": "super_admin",
   "sections": {
    "home": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "branding": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "links": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "contacts": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "minutes": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ],
     "scope": "own"
    },
    "metrics": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "agenda_week": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "agenda_activities": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "agenda_events": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "agenda_promos": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "agenda_results": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "operations": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "requests": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "table_reservations": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "web_editor": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "reports": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "lists": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "keys": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "monitoring": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "settings": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "wall": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    }
   },
   "fields": {
    "income": "all",
    "phone": "all",
    "account": "all",
    "clabe": "all"
   }
  }
 },
 {
  "table": "levels",
  "op": "insert",
  "row": {
   "id": "admin_yak",
   "sections": {
    "home": {
     "actions": [
      "view"
     ]
    },
    "branding": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "links": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "contacts": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "minutes": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ],
     "scope": "own"
    },
    "metrics": {
     "actions": [
      "view"
     ]
    },
    "agenda_week": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "agenda_activities": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "agenda_events": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "agenda_promos": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "agenda_results": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "operations": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "requests": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "table_reservations": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "reports": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "lists": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "wall": {
     "actions": [
      "view",
      "create"
     ]
    }
   },
   "fields": {
    "income": "all",
    "phone": "all",
    "account": "all",
    "clabe": "all"
   }
  }
 },
 {
  "table": "levels",
  "op": "insert",
  "row": {
   "id": "staff",
   "sections": {
    "home": {
     "actions": [
      "view"
     ]
    },
    "branding": {
     "actions": [
      "view"
     ]
    },
    "links": {
     "actions": [
      "view"
     ]
    },
    "contacts": {
     "actions": [
      "view"
     ]
    },
    "minutes": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ],
     "scope": "own"
    },
    "agenda_week": {
     "actions": [
      "view"
     ]
    },
    "agenda_activities": {
     "actions": [
      "view"
     ]
    },
    "agenda_events": {
     "actions": [
      "view"
     ]
    },
    "agenda_promos": {
     "actions": [
      "view"
     ]
    },
    "operations": {
     "actions": [
      "view"
     ]
    },
    "requests": {
     "actions": [
      "view",
      "create"
     ]
    },
    "table_reservations": {
     "actions": [
      "view",
      "edit"
     ]
    },
    "wall": {
     "actions": [
      "view",
      "create"
     ]
    }
   },
   "fields": {
    "phone": "all"
   }
  }
 },
 {
  "table": "levels",
  "op": "insert",
  "row": {
   "id": "activities_manager",
   "sections": {
    "home": {
     "actions": [
      "view"
     ]
    },
    "branding": {
     "actions": [
      "view"
     ]
    },
    "links": {
     "actions": [
      "view"
     ]
    },
    "contacts": {
     "actions": [
      "view"
     ]
    },
    "minutes": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ],
     "scope": "own"
    },
    "agenda_week": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "agenda_activities": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "agenda_events": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "agenda_promos": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "agenda_results": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "requests": {
     "actions": [
      "view",
      "create"
     ]
    },
    "wall": {
     "actions": [
      "view",
      "create"
     ]
    }
   },
   "fields": {
    "income": "agenda"
   }
  }
 },
 {
  "table": "levels",
  "op": "insert",
  "row": {
   "id": "dj_manager",
   "sections": {
    "home": {
     "actions": [
      "view"
     ]
    },
    "branding": {
     "actions": [
      "view"
     ]
    },
    "links": {
     "actions": [
      "view"
     ]
    },
    "contacts": {
     "actions": [
      "view",
      "edit"
     ],
     "scope": "talent"
    },
    "minutes": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ],
     "scope": "own"
    },
    "agenda_week": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ],
     "scope": "night"
    },
    "agenda_events": {
     "actions": [
      "view",
      "create",
      "edit",
      "delete"
     ]
    },
    "requests": {
     "actions": [
      "view",
      "create"
     ]
    },
    "wall": {
     "actions": [
      "view",
      "create"
     ]
    }
   },
   "fields": {
    "phone": "talent"
   }
  }
 },
 {
  "table": "levels",
  "op": "insert",
  "row": {
   "id": "volunteer",
   "sections": {
    "home": {
     "actions": [
      "view"
     ]
    },
    "branding": {
     "actions": [
      "view"
     ]
    },
    "links": {
     "actions": [
      "view"
     ]
    },
    "agenda_week": {
     "actions": [
      "view"
     ]
    },
    "agenda_activities": {
     "actions": [
      "view"
     ]
    },
    "agenda_promos": {
     "actions": [
      "view"
     ]
    },
    "wall": {
     "actions": [
      "view",
      "create"
     ]
    }
   },
   "fields": {}
  }
 },
 {
  "table": "levels",
  "op": "insert",
  "row": {
   "id": "read_only",
   "sections": {
    "home": {
     "actions": [
      "view"
     ]
    },
    "branding": {
     "actions": [
      "view"
     ]
    },
    "links": {
     "actions": [
      "view"
     ]
    },
    "contacts": {
     "actions": [
      "view"
     ]
    },
    "agenda_week": {
     "actions": [
      "view"
     ]
    },
    "agenda_activities": {
     "actions": [
      "view"
     ]
    },
    "agenda_events": {
     "actions": [
      "view"
     ]
    },
    "agenda_promos": {
     "actions": [
      "view"
     ]
    },
    "operations": {
     "actions": [
      "view"
     ]
    },
    "table_reservations": {
     "actions": [
      "view"
     ]
    },
    "wall": {
     "actions": [
      "view"
     ]
    }
   },
   "fields": {}
  }
 },
 {
  "table": "list_items",
  "op": "insert",
  "row": {
   "id": "lc-brand",
   "list": "link_category",
   "name": {
    "es": "Marca",
    "en": "Brand"
   },
   "tone": "arena"
  }
 },
 {
  "table": "list_items",
  "op": "insert",
  "row": {
   "id": "lc-web",
   "list": "link_category",
   "name": {
    "es": "Web",
    "en": "Website"
   },
   "tone": "laguna"
  }
 },
 {
  "table": "list_items",
  "op": "insert",
  "row": {
   "id": "lc-ops",
   "list": "link_category",
   "name": {
    "es": "Operación",
    "en": "Operations"
   },
   "tone": "neutral"
  }
 },
 {
  "table": "list_items",
  "op": "insert",
  "row": {
   "id": "cs-active",
   "list": "contact_status",
   "name": {
    "es": "Activo",
    "en": "Active"
   },
   "tone": "strong"
  }
 },
 {
  "table": "list_items",
  "op": "insert",
  "row": {
   "id": "cs-pending",
   "list": "contact_status",
   "name": {
    "es": "Pendiente",
    "en": "Pending"
   },
   "tone": "arena"
  }
 },
 {
  "table": "list_items",
  "op": "insert",
  "row": {
   "id": "cs-inactive",
   "list": "contact_status",
   "name": {
    "es": "Inactivo",
    "en": "Inactive"
   },
   "tone": "outline"
  }
 },
 {
  "table": "contact_categories",
  "op": "insert",
  "row": {
   "id": "talent",
   "name": {
    "es": "Talento",
    "en": "Talent"
   },
   "kind": "talent"
  }
 },
 {
  "table": "contact_categories",
  "op": "insert",
  "row": {
   "id": "team",
   "name": {
    "es": "Equipo",
    "en": "Team"
   },
   "kind": "team"
  }
 },
 {
  "table": "contact_categories",
  "op": "insert",
  "row": {
   "id": "suppliers",
   "name": {
    "es": "Proveedores",
    "en": "Suppliers"
   },
   "kind": "supplier"
  }
 },
 {
  "table": "catalog_items",
  "op": "insert",
  "row": {
   "id": "g-house",
   "kind": "genre",
   "name": "House"
  }
 },
 {
  "table": "catalog_items",
  "op": "insert",
  "row": {
   "id": "g-latin",
   "kind": "genre",
   "name": "Latin"
  }
 },
 {
  "table": "catalog_items",
  "op": "insert",
  "row": {
   "id": "ty-party",
   "kind": "event_type",
   "name": "Party Night"
  }
 },
 {
  "table": "catalog_items",
  "op": "insert",
  "row": {
   "id": "ty-talent",
   "kind": "event_type",
   "name": "Talent Night"
  }
 },
 {
  "table": "catalog_items",
  "op": "insert",
  "row": {
   "id": "ty-sunset",
   "kind": "event_type",
   "name": "Sunset Session"
  }
 },
 {
  "table": "catalog_items",
  "op": "insert",
  "row": {
   "id": "th-neon",
   "kind": "theme",
   "name": "Neon",
   "internal_notes": "Usar las luces moradas de la bodega."
  }
 },
 {
  "table": "catalog_items",
  "op": "insert",
  "row": {
   "id": "dc-bw",
   "kind": "dresscode",
   "name": "Black & White"
  }
 },
 {
  "table": "agenda_settings",
  "op": "insert",
  "row": {
   "id": "public",
   "show_prices": true,
   "show_status": false,
   "show_promos": true
  }
 },
 {
  "table": "alert_rules",
  "op": "insert",
  "row": {
   "id": "platform",
   "active": true,
   "user_ids": [],
   "channels": [
    "hub"
   ],
   "min_impact": "major"
  }
 },
 {
  "table": "alert_rules",
  "op": "insert",
  "row": {
   "id": "connection",
   "active": true,
   "user_ids": [],
   "channels": [
    "hub"
   ],
   "min_impact": "major"
  }
 },
 {
  "table": "alert_rules",
  "op": "insert",
  "row": {
   "id": "app",
   "active": true,
   "user_ids": [],
   "channels": [
    "hub"
   ],
   "min_impact": "major"
  }
 },
 {
  "table": "alert_rules",
  "op": "insert",
  "row": {
   "id": "security",
   "active": true,
   "user_ids": [],
   "channels": [
    "hub"
   ],
   "min_impact": "major"
  }
 }
]$yak$::jsonb);
