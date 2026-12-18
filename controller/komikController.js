const db = require("../models");

const Komik = db.Komik;
const Penulis = db.Penulis;
const Genre = db.Genre;

function parseGenreIds(genreIds) {
  if (!genreIds) return [];
  if (Array.isArray(genreIds)) return genreIds;
  if (typeof genreIds === "string") {
    const trimmed = genreIds.trim();
    if (trimmed.startsWith("[")) {
      return JSON.parse(trimmed);
    }
    return trimmed.split(",").map((id) => Number(id.trim())).filter(Boolean);
  }
  return [genreIds];
}

async function getAll(req, res) {
  try {
    const komik = await Komik.findAll({
      include: [
        {
          model: Penulis,
          as: "penulis",
          attributes: ["id", "nama", "email"]
        },
        {
          model: Genre,
          as: "genre",
          through: {
            attributes: []
          }
        }
      ]
    });

    return res.status(200).json(komik);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

async function create(req, res) {
  try {
    const {
      judul,
      sinopsis,
      tahun_terbit,
      penulis_id,
      genre_ids
    } = req.body;

    const penulis = await Penulis.findByPk(penulis_id);
    if (!penulis) {
      return res.status(404).json({
        message: "Penulis tidak ditemukan."
      });
    }

    const gambar = req.file
      ? req.file.filename
      : null;

    const komik = await Komik.create({
      judul,
      sinopsis,
      tahun_terbit,
      gambar,
      penulis_id
    });

    const parsedGenreIds = parseGenreIds(genre_ids);
    if (parsedGenreIds.length > 0) {
      const genres = await Genre.findAll({
        where: {
          id: parsedGenreIds
        }
      });

      await komik.setGenre(genres);
    }

    const result = await Komik.findByPk(komik.id, {
      include: [
        {
          model: Penulis,
          as: "penulis"
        },
        {
          model: Genre,
          as: "genre",
          through: {
            attributes: []
          }
        }
      ]
    });

    return res.status(201).json({
      message: "Komik berhasil ditambahkan.",
      data: result
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

async function update(req, res) {
  try {
    const { id } = req.params;

    const {
      judul,
      sinopsis,
      tahun_terbit,
      penulis_id,
      genre_ids
    } = req.body;

    const komik = await Komik.findByPk(id);

    if (!komik) {
      return res.status(404).json({
        message: "Komik tidak ditemukan."
      });
    }

    await komik.update({
      judul,
      sinopsis,
      tahun_terbit,
      penulis_id
    });

    if (genre_ids) {
      const parsedGenreIds = parseGenreIds(genre_ids);
      const genres = await Genre.findAll({
        where: {
          id: parsedGenreIds
        }
      });

      await komik.setGenre(genres);
    }

    const result = await Komik.findByPk(id, {
      include: [
        {
          model: Penulis,
          as: "penulis"
        },
        {
          model: Genre,
          as: "genre",
          through: {
            attributes: []
          }
        }
      ]
    });

    return res.status(200).json({
      message: "Komik berhasil diperbarui.",
      data: result
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

async function remove(req, res) {
  try {
    const { id } = req.params;

    const komik = await Komik.findByPk(id);

    if (!komik) {
      return res.status(404).json({
        message: "Komik tidak ditemukan."
      });
    }

    await komik.destroy();

    return res.status(200).json({
      message: "Komik berhasil dihapus."
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

module.exports = {
  getAll,
  create,
  update,
  remove
};
