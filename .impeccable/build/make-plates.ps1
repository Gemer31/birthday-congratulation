$ErrorActionPreference = 'Stop'
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public static class Plates
{
    static byte[] Read(Bitmap b, out BitmapData d)
    {
        d = b.LockBits(new Rectangle(0, 0, b.Width, b.Height), ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
        var px = new byte[d.Stride * b.Height];
        Marshal.Copy(d.Scan0, px, 0, px.Length);
        return px;
    }

    static void Write(Bitmap b, BitmapData d, byte[] px)
    {
        Marshal.Copy(px, 0, d.Scan0, px.Length);
        b.UnlockBits(d);
    }

    static Bitmap Canvas(int w, int h)
    {
        return new Bitmap(w, h, PixelFormat.Format32bppArgb);
    }

    static Graphics Smooth(Bitmap b)
    {
        var g = Graphics.FromImage(b);
        g.InterpolationMode = InterpolationMode.HighQualityBicubic;
        g.PixelOffsetMode = PixelOffsetMode.HighQuality;
        return g;
    }

    // Matte against the flat background colour sampled from the top-left corner.
    static Bitmap KeyFlat(Bitmap source)
    {
        var b = new Bitmap(source);
        var key = b.GetPixel(4, 4);
        BitmapData d;
        var px = Read(b, out d);
        for (int i = 0; i < px.Length; i += 4)
        {
            double db = px[i] - key.B, dg = px[i + 1] - key.G, dr = px[i + 2] - key.R;
            double a = Math.Max(0, Math.Min(1, (Math.Sqrt(db * db + dg * dg + dr * dr) - 28) / 50));
            if (a > 0 && a < 1)
            {
                px[i] = Clamp((px[i] - key.B * (1 - a)) / a);
                px[i + 1] = Clamp((px[i + 1] - key.G * (1 - a)) / a);
                px[i + 2] = Clamp((px[i + 2] - key.R * (1 - a)) / a);
            }
            px[i + 3] = (byte)(a * 255);
        }
        Write(b, d, px);
        return b;
    }

    static byte Clamp(double v) { return (byte)Math.Max(0, Math.Min(255, v)); }

    static Rectangle Bounds(Bitmap b)
    {
        BitmapData d;
        var px = Read(b, out d);
        int l = b.Width, t = b.Height, r = 0, bt = 0;
        for (int y = 0; y < b.Height; y++)
            for (int x = 0; x < b.Width; x++)
                if (px[y * d.Stride + x * 4 + 3] > 40)
                {
                    l = Math.Min(l, x); r = Math.Max(r, x);
                    t = Math.Min(t, y); bt = Math.Max(bt, y);
                }
        Write(b, d, px);
        return Rectangle.FromLTRB(l, t, r + 1, bt + 1);
    }

    public static void Gift(string input, string output)
    {
        using (var source = new Bitmap(input))
        using (var keyed = KeyFlat(source))
        using (var canvas = Canvas(750, 870))
        {
            var box = Bounds(keyed);
            int width = 450, height = box.Height * width / box.Width;
            var target = new Rectangle(150, 138, width, height);
            using (var mirror = Canvas(width, height))
            {
                using (var g = Smooth(mirror)) g.DrawImage(keyed, new Rectangle(0, 0, width, height), box, GraphicsUnit.Pixel);
                mirror.RotateFlip(RotateFlipType.RotateNoneFlipY);
                BitmapData d;
                var px = Read(mirror, out d);
                for (int y = 0; y < height; y++)
                {
                    double fade = 0.45 * Math.Max(0, 1 - y / (height * 0.75));
                    for (int x = 0; x < width; x++)
                    {
                        int i = y * d.Stride + x * 4 + 3;
                        px[i] = (byte)(px[i] * fade);
                    }
                }
                Write(mirror, d, px);
                using (var g = Smooth(canvas))
                {
                    g.DrawImage(mirror, target.X, target.Bottom - 45, width, height);
                    g.DrawImage(keyed, target, box, GraphicsUnit.Pixel);
                }
            }
            canvas.Save(output, ImageFormat.Png);
        }
    }

    // Light on black: brightness becomes alpha, colour is un-premultiplied.
    public static void Trace(string input, string output)
    {
        using (var source = new Bitmap(input))
        using (var lit = new Bitmap(source))
        using (var canvas = Canvas(870, 1140))
        {
            BitmapData d;
            var px = Read(lit, out d);
            for (int i = 0; i < px.Length; i += 4)
            {
                int m = Math.Max(px[i], Math.Max(px[i + 1], px[i + 2]));
                if (m < 10) { px[i + 3] = 0; continue; }
                for (int c = 0; c < 3; c++) px[i + c] = (byte)(px[i + c] * 255 / m);
                px[i + 3] = (byte)m;
            }
            Write(lit, d, px);
            using (var g = Smooth(canvas))
                g.DrawImage(lit, new Rectangle(0, 0, 870, 1140), new Rectangle(90, 30, 759, 994), GraphicsUnit.Pixel);
            canvas.Save(output, ImageFormat.Png);
        }
    }

    public static void Backdrop(string input, string output)
    {
        using (var source = new Bitmap(input))
        using (var canvas = Canvas(1080, 1920))
        {
            using (var g = Smooth(canvas)) g.DrawImage(source, 0, 0, 1080, 1920);
            canvas.Save(output, ImageFormat.Png);
        }
    }
}
'@

$root = Resolve-Path "$PSScriptRoot\..\.."
$src = "$env:USERPROFILE\.cursor\projects\c-Users-rakr0819-Desktop-projects-birthday-congratulation\assets"
$out = "$root\assets\plates"
New-Item -ItemType Directory -Force $out | Out-Null

[Plates]::Backdrop("$src\plate-backdrop.jpg", "$out\backdrop.png")
[Plates]::Gift("$src\plate-gift.jpg", "$out\gift.png")
[Plates]::Trace("$src\plate-trace.jpg", "$out\trace.png")
