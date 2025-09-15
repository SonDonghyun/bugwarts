import torch.nn as nn
import torch

NUM_CLASSES = 5  # run/search/greet/cold/bored

class CNN_LSTM(nn.Module):
    def __init__(self, input_size, output_size, units):
        super(CNN_LSTM, self).__init__()
        # input_size == 36, output_size == 64, units == 32 (예시)

        self.conv1d = nn.Conv1d(
            in_channels=input_size,     # 36
            out_channels=output_size,   # 64
            kernel_size=3,
            stride=1,
            padding=1                   # 길이 45 유지
        )

        self.bn1  = nn.BatchNorm1d(output_size)
        self.relu = nn.ReLU()

        self.lstm = nn.LSTM(
            input_size=output_size,     # 64 (Conv1d out 채널)
            hidden_size=units,          # 32
            num_layers=1,
            dropout=0.0,
            batch_first=True            # (B, T, C)
        )

        self.fc = nn.Linear(in_features=units, out_features=NUM_CLASSES)

    def forward(self, x):
        # x: (B, T, C) = (B, 45, 36)
        x = x.permute(0, 2, 1)          # (B, 36, 45)
        x = self.relu(self.bn1(self.conv1d(x)))  # (B, 64, 45)
        x = x.permute(0, 2, 1)          # (B, 45, 64)

        out, (h_n, c_n) = self.lstm(x)  # out: (B, 45, 32)
        x = out[:, -1, :]               # 마지막 타임스텝 (B, 32)
        x = self.fc(x)                  # (B, 5) ── logits
        return x
