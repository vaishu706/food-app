# Project Export Guide

This project is structured according to the Figma-to-Code export standards.

## Folder Structure
- `src/app/components/ui/`: Contains UI primitives (Buttons, Inputs, etc.).
- `src/app/components/`: Contains complex dashboard views.
- `src/lib/`: Backend utilities (Supabase client).
- `src/styles/`: Global CSS and theme configuration.

## Integration Rules
- Always use the `cn()` utility for the `className` prop.
- Ensure Radix UI primitives are used for accessible components.
- Keep the `@/` alias for importing from the `src` directory.
