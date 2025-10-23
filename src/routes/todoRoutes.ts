import { Router } from "express";
import { body, param, query } from "express-validator";
import * as ctrl from "../controllers/todoController";
import validate from "../utils/validate";

const router = Router();

router.post(
  "/",
  [
    body("title").isString().trim().notEmpty().withMessage("title required"),
    body("description").optional().isString(),
    body("completed").optional().isBoolean(),
    body("priority").optional().isIn(["low", "medium", "high"]),
  ],
  validate,
  ctrl.create
);

router.get(
  "/",
  [
    query("page").optional().isInt({ min: 1 }),
    query("limit").optional().isInt({ min: 1, max: 100 }),
    query("sortDir").optional().isIn(["asc", "desc"]),
    query("completed").optional().isBoolean().toBoolean(),
  ],
  validate,
  ctrl.list
);

router.get("/:id", [param("id").isMongoId()], validate, ctrl.getOne);

router.patch(
  "/:id",
  [
    param("id").isMongoId(),
    body("title").optional().isString().notEmpty(),
    body("description").optional().isString(),
    body("completed").optional().isBoolean(),
    body("priority").optional().isIn(["low", "medium", "high"]),
  ],
  validate,
  ctrl.update
);

// soft delete
router.delete("/:id", [param("id").isMongoId()], validate, ctrl.remove);

// hard delete
router.delete("/hard/:id", [param("id").isMongoId()], validate, ctrl.destroy);

export default { path: "/todo", router };
