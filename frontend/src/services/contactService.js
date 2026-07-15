import api from "./api";

const contactService = {
  createContact: async (contactData) => {
    const response = await api.post("/contacts", contactData);
    return response.data;
  },

  getAllContacts: async () => {
    const response = await api.get("/admin/contacts");
    return response.data;
  },

  getContactById: async (contactId) => {
    const response = await api.get(`/admin/contacts/${contactId}`);
    return response.data;
  },

  replyContact: async (contactId, adminReply) => {
    const response = await api.put(`/admin/contacts/${contactId}/reply`, {
      adminReply,
    });

    return response.data;
  },

  deleteContact: async (contactId) => {
    const response = await api.delete(`/admin/contacts/${contactId}`);
    return response.data;
  },

  getMyReplies: async () => {
    const response = await api.get("/contacts/my-replies");
    return response.data;
  },

  markReplyAsRead: async (contactId) => {
    const response = await api.put(`/contacts/${contactId}/read`);
    return response.data;
  },
};

export default contactService;