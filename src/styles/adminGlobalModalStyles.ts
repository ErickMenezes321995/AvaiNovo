export const adminGlobalModalContentProps = {
  bg: "#0B1D2D",
  color: "#F5F7FA",
  border: "1px solid rgba(148, 163, 179, 0.22)",
  borderRadius: "16px",
  boxShadow: "0 24px 64px rgba(0, 0, 0, 0.48)",
  sx: {
    "& label": { color: "#B8C5D1 !important" },
    "& input, & select, & textarea": {
      color: "#F5F7FA",
      backgroundColor: "#07111D",
      borderColor: "rgba(148, 163, 179, 0.28)",
    },
    "& select": { colorScheme: "dark" },
    "& select option": {
      color: "#F5F7FA",
      backgroundColor: "#0B1D2D",
    },
    "& input::placeholder, & textarea::placeholder": { color: "#8298B2" },
    "& input:focus, & select:focus, & textarea:focus": {
      borderColor: "#EAC53E",
      boxShadow: "0 0 0 1px #EAC53E",
    },
  },
};

export const adminGlobalModalHeaderProps = {
  bg: "linear-gradient(110deg, #07111D, #11283B)",
  color: "#EAC53E",
  borderBottom: "1px solid rgba(234, 197, 62, 0.24)",
};

export const adminGlobalModalFooterProps = {
  bg: "#07111D",
  borderTop: "1px solid rgba(148, 163, 179, 0.18)",
};

export const adminGlobalModalCloseButtonProps = {
  color: "#B8C5D1",
  _hover: { bg: "rgba(234, 197, 62, 0.1)", color: "#EAC53E" },
};
