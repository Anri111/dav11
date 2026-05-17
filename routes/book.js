const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Book = require("../models/Book");



router.get("/", async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const skip = (page - 1) * limit;

    const filters = {};

    if (req.query.author) {
      filters.author = req.query.author;
    }

    if (req.query.genre) {
      filters.genre = req.query.genre;
    }

    if (req.query.releaseYear) {
      filters.releaseYear = Number(req.query.releaseYear);
    }

    const books = await Book.find(filters)
      .skip(skip)
      .limit(limit);

    const total = await Book.countDocuments(filters);

    res.json({
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      books,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});



router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid ID",
      });
    }

    const book = await Book.findById(id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    res.json(book);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});



router.post("/", async (req, res) => {
  try {
    const { name, releaseYear, author, genre } = req.body;

    if (!name || !releaseYear || !author || !genre) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const newBook = await Book.create({
      name,
      releaseYear,
      author,
      genre,
    });

    res.status(201).json(newBook);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});



router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid ID",
      });
    }

    const updatedBook = await Book.findByIdAndUpdate(
      id,
      req.body,
      {
        new: true,
      }
    );

    if (!updatedBook) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    res.json(updatedBook);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});



router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid ID",
      });
    }

    const deletedBook = await Book.findByIdAndDelete(id);

    if (!deletedBook) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    res.json({
      message: "Book deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;