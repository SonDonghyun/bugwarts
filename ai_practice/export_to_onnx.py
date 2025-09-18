# export_to_onnx.py
import torch
MODEL_PATH = "model/model_v6.pt"

device = torch.device('cuda:0' if torch.cuda.is_available() else 'cpu')

model = torch.load(MODEL_PATH, map_location=device, weights_only=False)
model.eval()

dummy = torch.randn(1, 45, 36)  # (B, T, F)
torch.onnx.export(
    model, dummy, "./model/gesture.onnx",
    input_names=["input"], output_names=["logits"],
    dynamic_axes={"input": {0: "batch", 1: "time"}, "logits": {0: "batch"}},
    opset_version=17
)
print("saved to public/models/gesture.onnx")
