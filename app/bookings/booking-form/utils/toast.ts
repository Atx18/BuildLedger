import { toast } from 'sonner';

// Toast configuration for top-right positioning
const toastConfig = {
  position: 'top-right' as const,
  duration: 3000,
};

export const showToast = {
  success: (message: string) => {
    toast.success(message, toastConfig);
  },
  
  error: (message: string) => {
    toast.error(message, toastConfig);
  },
  
  warning: (message: string) => {
    toast.warning(message, toastConfig);
  },
  
  info: (message: string) => {
    toast.info(message, toastConfig);
  },
  
  // Specific toast messages for the booking form
  formSaved: () => {
    toast.success("Form saved as draft successfully!", toastConfig);
  },
  
  formSubmitted: () => {
    toast.success("Form validated successfully!", toastConfig);
  },
  
  formError: (action: string, error: string) => {
    toast.error(`Error ${action}: ${error}`, toastConfig);
  },
  
  validationError: () => {
    toast.error("Please fix the validation errors before continuing.", toastConfig);
  },
  
  dataNotReady: () => {
    toast.warning("Booking data is not ready yet. Please wait.", toastConfig);
  },  

  notSignedIn: () => {
    toast.error("You must be signed in to access this page.", toastConfig); 
  }
};