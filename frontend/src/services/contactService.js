import api from "./api";

const contactService = {
  createContact: async (contactData) => {
    const response = await api.post(
      "/contacts",
      contactData,
    );

    return response.data;
  },

  getAllContacts: async () => {
    const response = await api.get(
      "/admin/contacts",
    );

    return response.data;
  },

  getContactById: async (contactId) => {
    const response = await api.get(
      `/admin/contacts/${contactId}`,
    );

    return response.data;
  },

  deleteContact: async (contactId) => {
    await api.delete(
      `/admin/contacts/${contactId}`,
    );
  },
};

export default contactService;
