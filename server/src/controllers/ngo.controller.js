// server/src/controllers/ngo.controller.js

import Ngo from '../models/Ngo.js';
import bcrypt from 'bcryptjs';
import Volunteer from '../models/Volunteer.js'; // ✅ --- ADDED IMPORT ---
import VolunteerApplication from '../models/VolunteerApplication.js'; // ✅ --- ADDED IMPORT ---

// Helper to find the NGO and check permissions
async function getNgo(req) {
  // req.user.id comes from the authMiddleware
  const ngo = await Ngo.findById(req.user.id);

  if (!ngo) {
    throw new Error('NGO not found');
  }
  if (req.user.role !== 'ngo' || ngo._id.toString() !== req.user.id) {
    throw new Error('Not authorized');
  }
  return ngo;
}

// --- (i) Organization Profile ---
export const getNgoSettings = async (req, res) => {
  try {
    // We select '-passwordHash' to exclude it from the response
    const ngo = await Ngo.findById(req.user.id).select('-passwordHash');
    if (!ngo) {
      return res.status(404).json({ message: 'NGO not found' });
    }
    res.json(ngo);
  } catch (error) {
    console.error('Get NGO Settings error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const ngo = await getNgo(req);

    // Update the profile sub-document
    // We also update ngoName and contactEmail on the root
    ngo.ngoName = req.body.ngoName || ngo.ngoName;
    ngo.profile.website = req.body.website;
    ngo.profile.missionStatement = req.body.missionStatement;
    ngo.profile.aboutUs = req.body.aboutUs;
    ngo.profile.contactEmail = req.body.contactEmail;
    ngo.profile.contactPhone = req.body.contactPhone;
    ngo.profile.address = req.body.address;
    // Note: Logo & Banner URLs are handled in separate upload routes

    await ngo.save();
    res.json({
      message: 'Profile updated successfully',
      profile: ngo.profile,
      ngoName: ngo.ngoName,
    });
  } catch (error) {
    console.error('Update Profile error:', error.message);
    res
      .status(error.message === 'Not authorized' ? 403 : 500)
      .json({ message: error.message || 'Server error' });
  }
};

// --- NEW: LOGO & BANNER UPLOAD CONTROLLERS ---
const handleFileUpload = async (req, res, fileType) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded.' });
  }

  try {
    const ngo = await getNgo(req);
    // Construct file URL, ensuring correct separators (forward slashes)
    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${
      req.file.filename
    }`;

    if (fileType === 'logo') {
      ngo.profile.logoUrl = fileUrl;
    } else if (fileType === 'banner') {
      ngo.profile.bannerUrl = fileUrl;
    }

    await ngo.save();
    res.json({ message: `${fileType} uploaded successfully`, url: fileUrl });
  } catch (error) {
    console.error(`Upload ${fileType} error:`, error.message);
    res
      .status(error.message === 'Not authorized' ? 403 : 500)
      .json({ message: error.message || 'Server error' });
  }
};

export const uploadLogo = async (req, res) => {
  await handleFileUpload(req, res, 'logo');
};

export const uploadBanner = async (req, res) => {
  await handleFileUpload(req, res, 'banner');
};

// --- (ii) Team Management ---
export const addTeamMember = async (req, res) => {
  const { fullName, email, role } = req.body;
  if (!fullName || !email || !role) {
    return res.status(400).json({ message: 'All fields are required' });
  }
  try {
    const ngo = await getNgo(req);

    // Check if email already exists in the team
    if (ngo.team.some((member) => member.email === email)) {
      return res
        .status(400)
        .json({ message: 'Team member with this email already exists' });
    }

    const newMember = { fullName, email, role, status: 'active' };
    ngo.team.push(newMember);
    await ngo.save();

    // Return the newly created member (it will have an _id)
    res.status(201).json({
      message: 'Team member added',
      member: ngo.team[ngo.team.length - 1],
    });
  } catch (error) {
    console.error('Add Team Member error:', error.message);
    res
      .status(error.message === 'Not authorized' ? 403 : 500)
      .json({ message: error.message || 'Server error' });
  }
};

export const updateTeamMember = async (req, res) => {
  const { memberId } = req.params;
  const { fullName, role, status } = req.body; // Don't allow email change

  try {
    const ngo = await getNgo(req);
    const member = ngo.team.id(memberId); // Find sub-document by its _id

    if (!member) {
      return res.status(404).json({ message: 'Team member not found' });
    }

    member.fullName = fullName || member.fullName;
    member.role = role || member.role;
    member.status = status || member.status;

    await ngo.save();
    res.json({ message: 'Team member updated', member });
  } catch (error) {
    console.error('Update Team Member error:', error.message);
    res
      .status(error.message === 'Not authorized' ? 403 : 500)
      .json({ message: error.message || 'Server error' });
  }
};

export const removeTeamMember = async (req, res) => {
  const { memberId } = req.params;
  try {
    const ngo = await getNgo(req);
    const member = ngo.team.id(memberId);

    if (!member) {
      return res.status(404).json({ message: 'Team member not found' });
    }

    // --- FIX: Use .deleteOne() instead of .remove() ---
    member.deleteOne();
    // ------------------------------------------------

    await ngo.save();

    res.json({ message: 'Team member removed' });
  } catch (error) {
    console.error('Remove Team Member error:', error.message);
    res
      .status(error.message === 'Not authorized' ? 403 : 500)
      .json({ message: error.message || 'Server error' });
  }
};

// --- (iii) Notifications ---
export const updateNotifications = async (req, res) => {
  try {
    const ngo = await getNgo(req);

    // req.body should be the full 'notifications' object
    ngo.notifications = req.body;
    await ngo.save();

    res.json({
      message: 'Notification settings updated',
      notifications: ngo.notifications,
    });
  } catch (error) {
    console.error('Update Notifications error:', error.message);
    res
      .status(error.message === 'Not authorized' ? 403 : 500)
      .json({ message: error.message || 'Server error' });
  }
};

// --- (iv) Security ---
export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: 'All password fields are required' });
  }
  if (newPassword.length < 6) {
    return res
      .status(400)
      .json({ message: 'New password must be at least 6 characters' });
  }

  try {
    const ngo = await getNgo(req);

    // Check current password
    const isMatch = await bcrypt.compare(currentPassword, ngo.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Incorrect current password' });
    }

    // Set new password (the pre-save hook in Ngo.js will hash it)
    ngo.passwordHash = newPassword;
    ngo.security.lastPasswordChange = new Date();
    await ngo.save();

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Change Password error:', error.message);
    res
      .status(error.message === 'Not authorized' ? 403 : 500)
      .json({ message: error.message || 'Server error' });
  }
};

export const updateTwoFactor = async (req, res) => {
  const { enable } = req.body; // Expecting { "enable": true } or { "enable": false }
  try {
    const ngo = await getNgo(req);
    ngo.security.twoFactorAuthEnabled = enable;
    await ngo.save();
    res.json({
      message: `Two-Factor Authentication ${enable ? 'enabled' : 'disabled'}`,
    });
  } catch (error) {
    console.error('Update 2FA error:', error.message);
    res
      .status(error.message === 'Not authorized' ? 403 : 500)
      .json({ message: error.message || 'Server error' });
  }
};

export const deleteOrganizationAccount = async (req, res) => {
  try {
    const ngo = await getNgo(req);

    // This is a hard delete.
    // A soft delete would involve setting an 'isActive' flag to false.
    await Ngo.findByIdAndDelete(req.user.id);

    res.json({ message: 'Organization account permanently deleted' });
  } catch (error) {
    console.error('Delete Account error:', error.message);
    res
      .status(error.message === 'Not authorized' ? 403 : 500)
      .json({ message: error.message || 'Server error' });
  }
};

// --- (v) Messaging --- ✅ --- NEW FUNCTION ADDED ---
/**
 * GET /api/ngo/messaging/volunteers
 * Gets a list of unique volunteers who have applied to this NGO's opportunities.
 */
export const getVolunteersForMessaging = async (req, res) => {
  try {
    const ngoId = req.user.id; // From authMiddleware

    // 1. Find all applications for this NGO
    const applications = await VolunteerApplication.find({ ngoId });

    // 2. Get a unique list of volunteer IDs from these applications
    const volunteerIds = [
      ...new Set(applications.map((app) => app.volunteerId.toString())),
    ];

    // 3. Find all volunteer details for those unique IDs
    const volunteers = await Volunteer.find({
      _id: { $in: volunteerIds },
    }).select('firstName lastName email profile.profilePictureUrl');

    res.status(200).json(volunteers);
  } catch (error) {
    console.error('Error fetching volunteers for messaging:', error);
    res.status(500).json({ message: 'Server error' });
  }
};